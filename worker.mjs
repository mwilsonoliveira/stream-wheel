import {handleApi} from './api.mjs'

// Cloudflare serves matching public files before invoking this handler.
export default {
 fetch(request,env){
  return handleApi(request,{cache:caches.default,limiter:env.API_LIMIT})
 }
}
