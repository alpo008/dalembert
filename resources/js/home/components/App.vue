<template>
  <div class="container-fluid wrapper grey-sunny-sky">

  <div class="d-flex justify-content-center loader" v-if="loadingState || networkError">
    <div class="alert alert-secondary reload-link" role="alert" v-if="networkError" 
      @click="reloadPage"
     >
      {{ $t('Network error. Click to reload.') }}
    </div>
    <div class="spinner-border" role="status" v-if="!networkError && !genericError">
      <span class="visually-hidden">Loading...</span>
    </div>
  </div>
  <div 
    class="alert alert-warning alert-dismissible generic-error fade show" 
    role="alert" 
    v-if="genericError"
  >
      {{ $store.getters.t(genericError[0]) }}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
  </div>

  <nav class="navbar navbar-expand-lg navbar-dark bg-with-gradient fixed-top">
    <div class="container-fluid">
      <button class="navbar-toggler" 
        type="button" 
        data-bs-toggle="collapse" 
        data-bs-target="#navbarDropdownMenu" 
        aria-controls="navbarDropdownMenu" 
        aria-expanded="false" 
        aria-label="Toggle navigation"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse" id="navbarDropdownMenu">
        <ul class="navbar-nav me-auto mb-2 mb-lg-0">
          <li class="nav-item">
            <router-link :class="navLinkClass('Home')" aria-current="page" to="/">
              {{ $store.getters.t('Home') }}
            </router-link>
          </li>
          <li class="nav-item">
            <router-link :class="navLinkClass('Meteo')" to="/meteo">
              {{ $store.getters.t('Meteostation') }}
            </router-link>
          </li>
          <li class="nav-item">
            <router-link :class="navLinkClass('Webcam')" to="/webcam">
              {{ $store.getters.t('Web camera') }}
            </router-link>
          </li>
          <li class="nav-item">
            <router-link :class="navLinkClass('Download')" to="/download">
              {{ $store.getters.t('Downloads') }}
            </router-link>
          </li>
          <li class="nav-item">
            <router-link :class="navLinkClass('Add')" to="/add">
              {{ $store.getters.t('Add sticker') }}
            </router-link>
          </li>
        </ul>
      </div>
      <span class="navbar-brand mb-0" style="max-width: 75%"><!--  28 symbols -->
        {{ dateString }}
      </span>
    </div>
  </nav>

  <Modal />

  <div class="pt-70 mh-85" v-if="$store.getters.configIsReady">
    <router-view></router-view>
  </div>
    <footer class="py-1 fixed-bottom bg-with-gradient mh-24">
      <div>
        <div class="marquee-container">
          <div
            id="dynamicMarquee" 
            class="marquee-track" 
            :class="{ 'is-emergency': hasEmergency }" 
            :style="marqueeStyle"
          >
          <!-- Проходим 2 круга для бесшовной CSS-анимации -->
            <template v-for="copy in 2" :key="copy">
              <span
                v-for="(item, index) in tickerItems"
                :key="`${copy}-${index}`"
                :aria-hidden="copy > 1 ? 'true' : undefined"
                class="marquee-item px-4"
                :class="item.type === 'alert' ? 'text-warning fw-bold' : 'text-white'"
              >
                {{ item.text }}
              </span>
            </template>
          </div>
        </div>
      </div>
  </footer>
</div>
</template>

<script>
  import Modal from "./Modal.vue";
  import { Collapse } from 'bootstrap';
  const MARQUEE_ANIMATION_SPEED = 0.18;
  export default {
    components: { Modal },
    data: function () {
      return {
        loadingState: false,
        genericError: false,
        networkError: false,
        collapseInstance: null,
        dateString: '',
        tickerItems: [],
        tickerLength: 0
      }
    },
    async created() {
      if(!this.$store.getters.configIsReady) {
        await this.$store.dispatch('httpRequest', {
          url: '/home/settings',
          method: 'POST',
          data: null,
          mutation: 'updateConfig'
        });
      }
    },
    async mounted() {
      await this.$store.dispatch('httpRequest', {
        url: '/meteo/description',
        method: 'GET',
        data: null,
        mutation: 'setWeatherTicker'
      });
    },
    updated() {
      this.refreshDate();
      if (this.collapseInstance === null) {
        this.collapseInstance = new Collapse(document.getElementById("navbarDropdownMenu"),
        {toggle: false});
      }
      this.collapseInstance.hide();
    },
    methods: {
      refreshDate() {
        let date = new Date();
        let formatter = new Intl.DateTimeFormat(this.$store.getters.currentLocale, {
          weekday: 'long',
          //year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
        let str =  formatter.format(date);
        this.dateString =str.charAt(0).toUpperCase() + str.slice(1);
      },
      reloadPage() {
        window.location.reload();
      },
      navLinkClass(routeName) {
        let result = 'nav-link';
        if (this.$route.name === routeName) {
          result += ' active';
        }
        return result;
      },
      setTicker() {
        const emergency = this.$store.getters.emergencyStickersWithoutAttachments;
        const weather = this.$store.getters.weatherTicker;
        this.tickerItems = [];
        this.tickerLength = 0;

        if (typeof emergency !== 'undefined' && emergency.length > 0) {
          emergency.forEach((st) => {
            this.tickerItems.push({ type: 'alert', text: `⚠️ ${st.contact_name} : ${st.message}` });
            this.tickerLength += (st.contact_name.length + st.message.length);
          });
        }
        if (typeof weather === 'string') {
          this.tickerLength += weather.length;
          this.tickerItems.push({ type: 'weather', text: weather });
        }
      }
    },
    computed: {
      hasEmergency() {
        return this.$store.getters.emergencyStickers.length > 0;
      },
      marqueeStyle() {
        return 'animation-duration:' + this.tickerLength * MARQUEE_ANIMATION_SPEED + 's;';
      }
    },
    watch: {
      $route(to, from) {
      },
      '$store.state.general.loading' (val) {
        this.loadingState = val;
      },
      '$store.state.general.networkError' (val) {
        this.networkError = val;
      },
      '$store.state.general.httpErrors.generic' (val) {
        this.genericError = val;
      },
      '$store.state.stickers.active' (val) {
        this.setTicker();
      },
      '$store.state.meteo.current' (val) {
        this.setTicker();
      }
    }
  }

</script>

<style scoped>
  .wrapper {
    padding: 0;
  }
  .reload-link {
    position:fixed;
    cursor: pointer;
  }
  .generic-error {
    position: fixed;
    top: 40%;
    justify-self: center;
  }
  .full-screen {
    width: 100vw;
    height: 100vh;
  }
  .loader {
    width: 100vw;
    height: 100vh;
    z-index: 1000;
    align-items: center;
    position: fixed;
    backdrop-filter: blur(2px);
  }

  .navbar-pos-absolute {
    position: absolute;
    width: 100vw;
    z-index: 1;
  }

  .bg-with-gradient {
    background-color: #0f172a;
    background-image: 
      radial-gradient(at 10% 20%, rgba(56, 189, 248, 0.3) 0px, transparent 50%),
      radial-gradient(at 90% 80%, rgba(236, 72, 153, 0.3) 0px, transparent 50%),
      radial-gradient(at 50% 50%, rgba(99, 102, 241, 0.2) 0px, transparent 50%);
  }

  .dark-water-layered {
    background: 
      radial-gradient(at 20% 20%, rgba(10, 61, 98, 0.4) 0px, transparent 50%),
      radial-gradient(at 80% 40%, rgba(0, 140, 153, 0.15) 0px, transparent 50%),
      linear-gradient(160deg, #031424 0%, #010a12 100%);
  }

  .grey-sunny-sky {
    background: radial-gradient(
      circle at 80% 20%,      /* Солнце смещено чуть выше центра */
      #fffde6 0%,             /* Мягкий тепло-белый центр солнца */
      #e2e7ec 15%,            /* Светлое свечение сквозь облака */
      #9faab5 45%,            /* Основной серый цвет туч */
      #5a6570 100%            /* Темные грозовые края */
    );
  }

.marquee-container {
  width: 100%;
}

.marquee-track {
  display: flex;
  width: max-content;
  animation-name: scroll-left;
  animation-iteration-count: infinite;
  animation-timing-function: linear;
}

.marquee-track:hover {
  animation-play-state: paused;
}

@keyframes scroll-left {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-50%);
  }
}

</style>