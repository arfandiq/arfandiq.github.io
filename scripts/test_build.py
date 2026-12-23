#!/usr/bin/env python3
"""Exercise folder discovery and edits in a temporary copy, never live photos."""
import json, shutil, tempfile, unittest
from pathlib import Path
from urllib.parse import unquote
import build

class PhotoWorkflowTest(unittest.TestCase):
    def setUp(self):
        self.original=build.ROOT
        self.temp=tempfile.TemporaryDirectory()
        self.root=Path(self.temp.name)
        shutil.copytree(self.original/'data',self.root/'data')
        (self.root/'assets/js').mkdir(parents=True)
        build.ROOT=self.root
    def tearDown(self):
        build.ROOT=self.original;self.temp.cleanup()
    def test_drop_sort_metadata_delete(self):
        first=build.build()
        p=first['projects'][0]
        self.assertEqual(p['photos'],[])
        folder=self.root/p['photoFolder']
        for name in ('10-result.JPG','2-build.png','00 cover.webp','notes.txt'):(folder/name).write_bytes(b'fixture')
        (folder/'metadata.json').write_text(json.dumps({'00 cover.webp':{'alt':'Original ROV photograph','caption':'Assembly'}}))
        updated=build.build()['projects'][0]['photos']
        self.assertEqual([Path(unquote(p['src'])).name for p in updated],['00 cover.webp','2-build.png','10-result.JPG'])
        self.assertIn('%20',updated[0]['src'])
        self.assertEqual(updated[0]['caption'],'Assembly')
        for name in ('10-result.JPG','2-build.png','00 cover.webp'):(folder/name).unlink()
        self.assertEqual(build.build()['projects'][0]['photos'],[])
    def test_new_project_and_photo_folder(self):
        file=self.root/'data/projects.json';data=json.loads(file.read_text())
        new=dict(data[0],id='new-research',title='New research',featured=False,photoFolder='assets/photos/projects/new-research')
        data.append(new);file.write_text(json.dumps(data))
        result=build.build()
        self.assertEqual(len(result['projects']),14)
        self.assertTrue((self.root/new['photoFolder']).is_dir())
    def test_cover_first_and_light_copy(self):
        file=self.root/'data/projects.json';data=json.loads(file.read_text());data[0]['cover']='02.png';file.write_text(json.dumps(data))
        build.build();folder=self.root/data[0]['photoFolder']
        for name in ('00.jpg','01.jpg','02.png'):(folder/name).write_bytes(name.encode())
        self.assertEqual([p['name'] for p in build.build()['projects'][0]['photos']],['02.png','00.jpg','01.jpg'])
        copy=self.root/build.WEB_FOLDER/build.web_name(folder/'00.jpg','l')
        copy.parent.mkdir(parents=True);copy.write_bytes(b'RIFF0000WEBPVP8X'+bytes(8)+(1599).to_bytes(3,'little')+(799).to_bytes(3,'little'))
        light,original=build.build()['projects'][0]['photos'][1:]
        self.assertEqual((light['src'],light['ratio']),(copy.relative_to(self.root).as_posix(),2.0))
        self.assertTrue(original['src'].endswith('/01.jpg'))
        (folder/'00.jpg').write_bytes(b'changed photo')
        self.assertTrue(build.build()['projects'][0]['photos'][1]['src'].endswith('/00.jpg'))
    def test_team_entry_needs_a_role(self):
        file=self.root/'data/projects.json';data=json.loads(file.read_text());data[0].update(by='team',role='');file.write_text(json.dumps(data))
        with self.assertRaisesRegex(ValueError,'needs your role'):build.build()
    def test_course_project_needs_course_name(self):
        file=self.root/'data/projects.json';data=json.loads(file.read_text());data[0].update(by='course');file.write_text(json.dumps(data))
        with self.assertRaisesRegex(ValueError,'needs the course name'):build.build()
    def test_range_rejects_unknown_entry(self):
        file=self.root/'data/profile.json';data=json.loads(file.read_text());data['range'][0]['entries'].append(['not-there','X']);file.write_text(json.dumps(data))
        with self.assertRaisesRegex(ValueError,'unknown id'):build.build()
    def test_duplicate_id_is_rejected(self):
        file=self.root/'data/projects.json';data=json.loads(file.read_text());data.append(data[0]);file.write_text(json.dumps(data))
        with self.assertRaisesRegex(ValueError,'Duplicate id'):build.build()
    def test_outside_photo_folder_is_rejected(self):
        file=self.root/'data/projects.json';data=json.loads(file.read_text());data[0]['photoFolder']='assets/photos/../../outside';file.write_text(json.dumps(data))
        with self.assertRaisesRegex(ValueError,'inside assets/photos'):build.build()

if __name__=='__main__':unittest.main()
