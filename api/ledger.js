import { handler } from '../server/handler.js'
import * as store from '../server/ledger.js'
export default handler(store)
