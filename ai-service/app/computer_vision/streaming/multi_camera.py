from concurrent.futures import ThreadPoolExecutor


class MultiCameraManager:
    def __init__(self, sources):
        self.sources = dict(sources)
        self.streams = {}
        self.executor = ThreadPoolExecutor(max_workers=max(1, len(self.sources)))

    def start_all(self, stream_factory):
        results = {}
        for name, source in self.sources.items():
            stream = stream_factory(source)
            self.streams[name] = stream
            try:
                stream.start()
                results[name] = "started"
            except Exception as exc:
                results[name] = f"error: {exc}"
        return results

    def read_all(self):
        futures = {
            name: self.executor.submit(stream.read)
            for name, stream in self.streams.items()
        }
        return {name: future.result() for name, future in futures.items()}

    def stop_all(self):
        for stream in self.streams.values():
            stream.stop()
        self.streams.clear()
        self.executor.shutdown(wait=False)
