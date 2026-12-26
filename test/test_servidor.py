import http.client
import http.server
import threading
import unittest
from functools import partial
from pathlib import Path

from servidor import Handler

ROOT = Path(__file__).resolve().parents[1]


class ServidorTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = http.server.ThreadingHTTPServer(
            ('127.0.0.1', 0), partial(Handler, directory=str(ROOT))
        )
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.thread.join()
        cls.server.server_close()

    def status(self, path):
        connection = http.client.HTTPConnection('127.0.0.1', self.server.server_port)
        connection.request('GET', path)
        response = connection.getresponse()
        response.read()
        status = response.status
        connection.close()
        return status

    def test_bloquea_rutas_codificadas(self):
        for path in ('/old/index.html', '/old%2findex.html', '/%2egit/config'):
            with self.subTest(path=path):
                self.assertEqual(self.status(path), 403)

    def test_bloquea_listados_de_directorios(self):
        self.assertEqual(self.status('/src/'), 403)

    def test_sirve_la_aplicacion_en_la_raiz(self):
        self.assertEqual(self.status('/'), 200)


if __name__ == '__main__':
    unittest.main()
