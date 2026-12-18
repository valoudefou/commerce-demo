export default defineNuxtRouteMiddleware((to) => {
  // Only apply to product detail routes.
  if (to.path.startsWith('/products/') || to.path.includes('/products/')) {
    const id = 'id' in to.params ? to.params.id : undefined
    const param = Array.isArray(id) ? id.join('-') : String(id ?? '')
    const match = param.match(/(\d+)(?!.*\d)/)

    if (match && match[1] !== param) {
      return navigateTo(`/products/${match[1]}`, { replace: true, redirectCode: 301 })
    }
  }
})
