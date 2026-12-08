import path from 'node:path'
import { loadContent } from './content/loadContent.mjs'

loadContent(path.resolve('content'))
