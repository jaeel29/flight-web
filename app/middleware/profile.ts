export default defineNuxtRouteMiddleware((to, from) => {
  // Only restrict access to profile-related pages
  if (to.path.startsWith('/profile')) {
    const user = useSupabaseUser()
    
    if (!user.value) {
      return navigateTo('/login')
    }
  }
})