"""Explicit operator smoke test. Writes one encrypted synthetic object, never reads logs."""
import argparse
from pathlib import Path
import sys
from uuid import uuid4

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'apps/api'))
from app.repositories.chat_logs import get_writer


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--upload', action='store_true', help='Upload a synthetic encrypted test object to the configured bucket')
    args = parser.parse_args()
    try:
        writer = get_writer()
        if writer is None:
            raise RuntimeError()
        if not args.upload:
            print('Local log configuration and key formats are valid. GCS connectivity was not tested.')
            return 0
        event = {'schema_version': 1, 'event_id': str(uuid4()), 'test': True,
                 'question': '架空の動作確認：1+1は？', 'answer': '2です。'}
        status = writer.save(event)
        if status != 'saved':
            raise RuntimeError()
        print('Synthetic encrypted log uploaded. Object: ' + event['event_id'] + '.jwe')
        return 0
    except Exception:
        print('Log check failed. Check settings, key formats, connectivity, and bucket create permission. No plaintext fallback.', file=sys.stderr)
        return 1


if __name__ == '__main__':
    sys.exit(main())
