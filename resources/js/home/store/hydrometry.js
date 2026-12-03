import moment from "moment/dist/moment";
export default {
	state : {
    current: null,
    history: null,
    updatedAt: null,
    stats: [],
    units: {
      level: 'CM',
      ice_thickness: 'CM'
    },
    perDay: null,
    perMonth: null,
    perWeek: null,
    display: null
	},
	mutations : {
    setHydrometry(state, payload) {
      if(payload?.current) {
        state.current = payload.current;
      } else {
        if(payload.history.length) {
          state.current = payload.history.at(-1);
        }
      }
      if (typeof state.current?.updated_at !== 'undefined') {
        state.updatedAt =  moment(state.current.updated_at).format('DD.MM.YYYY HH:mm');
      }
      state.history = payload?.history ?? null;
      state.stats = payload?.stats ?? null;
      state.perDay = payload?.perDay ?? null;
      state.perWeek = payload?.perWeek ?? null;
      state.perMonth = payload?.perMonth ?? null;
      state.nplRelative = payload?.nplRelative ?? null;
      state.units.temp = payload?.tempUnit ?? null;
      state.display = payload?.display ?? null;
    }
	},
	actions : {
	},
	getters: {
    currentHydrometry(state) {
      return state.current;
    },
    displayHydrometrySettings(state) {
      return state.display;
    },
    currentWaterTemperature(state, getters) {
      return getters.findOrFail(state, 'current.temp_local') ?? 
        (getters.findOrFail(state, 'current.temp_ext') ?? null);
    },
    currentWaterLevel(state, getters) {
      return getters.findOrFail(state, 'current.level_headwater_iv') ?? 
        (getters.findOrFail(state, 'current.level_local') ?? 0) / 100;
    },
    currentIceThicknessLocal(state, getters) {
      return getters.findOrFail(state, 'current.ice_thickness_local') ?? 
        getters.findOrFail(state, 'latest.ice_thickness_local');
    },
    currentIceThicknessExternal(state, getters) {
      return getters.findOrFail(state, 'current.ice_thickness_ext') ?? 
        getters.findOrFail(state, 'latest.ice_thickness_ext');
    },
    currentTurbulence(state, getters) {
      return getters.findOrFail(state, 'current.turbulence');
    },
    hydrometryHistory(state) {
      return state.history;
    },
    hydrometryUnit: (state, getters) => (name) => {
      return getters.findOrFail(state.units, name);
    },
    dailyChange: (state, getters) => (parameter) => {
      return getters.findOrFail(state.perDay, parameter);
    },
    weeklyChange: (state, getters) => (parameter) => {
      return getters.findOrFail(state.perWeek, parameter);
    },
    monthlyChange: (state, getters) => (parameter) => {
      return getters.findOrFail(state.perMonth, parameter);
    },
    nplRelative(state) {
      return state.nplRelative;
    },
    hydrometryUpdatedAt(state) {
      return state.updatedAt;
    },
    waterTemperatureHistory(state, getters) {
      let wth = state.history;
      let labels = [];
      let waterTemperatureDataset = [];
      Object.keys(wth).forEach(key => {
        if (!isNaN(key)) {
          let dateTime = getters.findOrFail(wth, key + '.updated_at');
          let value = getters.findOrFail(wth, key + '.temp_local');
          labels.push(moment(dateTime).format("DD.MM HH:mm"));
          waterTemperatureDataset.push(parseFloat(value));
        }
      });
      return {
        'labels':labels,
        'datasets': [
          {
            data: waterTemperatureDataset,
            label: getters.t('Water temperature') + ', ' + getters.t('℃'),  
            borderColor: '#06b6d4',               
            backgroundColor: 'rgba(6, 182, 212, 0.15)',
            fill: true,                          
            borderWidth: 2,                      
            tension: 0.35,                       
            pointRadius: 0,                      
            pointHoverRadius: 5,                 
            pointHoverBackgroundColor: '#ffffff',
            spanGaps: true
          }
        ]
      };
    },
    waterLevelHistory(state, getters) {
      let wlh = state.history;
      let labels = [];
      let kimLevelDataset = [];
      let localLevelDataset = [];
      Object.keys(wlh).forEach(key => {
        if (!isNaN(key)) {
          let dateTime = getters.findOrFail(wlh, key + '.created_at');
          let valueIv = getters.findOrFail(wlh, key + '.level_headwater_iv');
          let valueLocal = getters.findOrFail(wlh, key + '.level_local');
          labels.push(moment(dateTime).format("DD.MM HH:mm"));
          kimLevelDataset.push(valueIv);
          localLevelDataset.push(valueLocal);
        }
      });
      return {
        'labels':labels,
        'datasets': [
          {
            data: kimLevelDataset,
            label: getters.t('Waterworks headwater level') + ', ' + getters.t('CM'),  
            borderColor: '#a78bfa',               // Мягкий лавандово-сиреневый (отлично контрастирует с голубым)
            backgroundColor: 'transparent',       // Без заливки, чтобы не перекрывать голубой фон
            fill: false,
            borderWidth: 2,
            borderDash: [6, 4],                   // Аккуратный пунктир визуально подчеркнет, что это внешний ориентир
            tension: 0.3,
            pointRadius: 0,
            pointHoverRadius: 5,
            spanGaps: 1000 * 60 * 60 * 72 
          },
          {
            data: localLevelDataset,
            label: getters.t('Measured level') + ', ' + getters.t('CM'),  
            borderColor: '#38bdf8',               // Яркий небесно-голубой
            backgroundColor: 'rgba(56, 189, 248, 0.14)',
            fill: true,                           // Заливка только у основного графика
            borderWidth: 2.5,
            tension: 0.3,
            pointRadius: 0,
            pointHoverRadius: 5,
            spanGaps: true
          }
        ]
      };
    },
    iceThicknessHistory(state, getters) {
      let ith = state.history;
      let labels = [];
      let extThicknessDataset = [];
      let localThicknessDataset = [];
      Object.keys(ith).forEach(key => {
        if (!isNaN(key)) {
          let dateTime = getters.findOrFail(ith, key + '.created_at');
          let valueExternal = getters.findOrFail(ith, key + '.ice_thickness_ext');
          let valueLocal = getters.findOrFail(ith, key + '.ice_thickness_local');
          labels.push(moment(dateTime).format("DD.MM HH:mm"));
          extThicknessDataset.push(valueExternal);
          localThicknessDataset.push(valueLocal);
        }
      });
      return {
        'labels':labels,
        'datasets': [
          {
            data: localThicknessDataset,
            label: getters.t('Measured thickness') + ', ' + getters.t('mm'),   
            borderColor: '#a78bfa',
            backgroundColor: 'transparent',
            fill: false,
            borderWidth: 2.5,
            tension: 0.3,
            pointRadius: 0,
            pointHoverRadius: 5,
            spanGaps: 1000 * 60 * 60 * 72 
          },
          {
            data: extThicknessDataset,
            label: getters.t('Third party thickness') + ', ' + getters.t('mm'),  
            borderColor: '#38bdf8',               // Яркий небесно-голубой
            backgroundColor: 'rgba(56, 189, 248, 0.14)',
            fill: true,                           // Заливка только у основного графика
            borderWidth: 2,
            borderDash: [6, 4],
            tension: 0.3,
            pointRadius: 0,
            pointHoverRadius: 5,
            spanGaps: true
          }
        ]
      };
    }
	}
}