export const useConfidenceFlags = (visitorId: Ref<string> | string) => {
  const id = isRef(visitorId) ? visitorId : ref(visitorId)

  const { data, error, refresh, status } = useAsyncData(
    `confidence-flags-${id.value}`,
    () => $fetch('/api/flags', { query: { visitorId: id.value } }),
    { watch: [id] }
  )

  return { data, error, refresh, status }
}
