<template>
  <div class="mb-3">
  <button
    type="button"
    @click="goBack"
    class="btn-go-back"
    :title="$store.getters.t('Back')"
  >
    <svg
      width="20"
      height="20"
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M14.389 7.956v4.374l1.056 0.010c7.335 0.071 11.466 3.333 12.543 9.944-4.029-4.661-8.675-4.663-12.532-4.664h-1.067v4.337l-9.884-7.001 9.884-7zM15.456 5.893l-12.795 9.063 12.795 9.063v-5.332c5.121 0.002 9.869 0.26 13.884 7.42 0-4.547-0.751-14.706-13.884-14.833v-5.381z"
        fill="currentColor"
      />
    </svg>
    <span>{{ $store.getters.t('Back') }}</span>
  </button>
</div>
</template>

<script>

export default {
  name: 'GoBack',
  data() {
    return {
    }
  },
  methods: {
    goBack() {
      if (window.history.length > 1) {
        this.$router.go(-1);
      } else {
        this.$router.push('/');
      }
    }
  }
}
</script>

<style scoped>

.btn-go-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 16px;
  border-radius: 9999px;
  background-color: rgba(30, 34, 41, 0.8);
  border: 1px solid rgba(56, 189, 248, 0.35);
  color: #38bdf8;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
}

.btn-go-back:hover,
.btn-go-back:active {
  background-color: #38bdf8;
  color: #0f172a;
  transform: translateX(-2px);
}

</style>