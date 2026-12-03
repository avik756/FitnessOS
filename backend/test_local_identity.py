import io
import json
import unittest
from backend import features
from backend import test_phone


class LocalIdentityTests(unittest.TestCase):
    setUp = test_phone.PhoneTests.setUp
    handler = test_phone.PhoneTests.handler

    def test_outbox_account_mismatch_is_rejected(self):
        handler = self.handler()
        data = json.dumps(self.payload).encode()
        handler.path = '/api/sets'
        handler.headers.update({'Content-Type': 'application/json', 'Content-Length': str(len(data)), 'X-FitnessOS-Account': 'different-account'})
        handler.rfile = io.BytesIO(data)
        handler.do_POST()
        self.assertEqual(self.results[-1][0], 403)

    def test_display_name_roundtrip_and_validation(self):
        value = {'display_name': 'Avik', 'sections': []}
        features.save_workspace(value, self.database)
        self.assertEqual(features.get_workspace(self.database)['display_name'], 'Avik')
        for name in [None, 123, 'a' * 81, 'bad\nname']:
            with self.assertRaises(ValueError):
                features.validate_workspace({'display_name': name})


if __name__ == '__main__':
    unittest.main()
