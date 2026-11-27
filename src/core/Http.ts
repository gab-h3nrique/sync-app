import adapter from './adapters/fetchAdapter'


// function factory() {

//     const { get, post, delete: del, upload } = adapter

//     return {

//         get: get,
//         post: post,
//         delete: del,
//         upload: upload

//     }

// }

const Http = adapter

export default Http
