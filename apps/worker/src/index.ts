import { ENV } from './env';
import { Engine } from './engine';
import { makeControlServer } from './control';

const engine = new Engine();
engine.start();

const app = makeControlServer(engine);
app.listen(ENV.PORT, () => console.log(`[worker] listening on :${ENV.PORT}`));