(function() {
  'use strict';

  class CountdownTimer {
    constructor(container) {
      this.container = container;
      this.shop = container.dataset.shop;
      this.productId = container.dataset.productId || null;
      this.collectionId = container.dataset.collectionId || null;
      this.position = container.dataset.position || 'top';
      
      const backendUrl = "https://477wqb22-3009.use.devtunnels.ms";
      this.apiBase =  `${backendUrl}/api/timers/public`;
      this.timers = [];
      this.activeTimer = null;
      this.intervalId = null;
      this.cache = {
        data: null,
        timestamp: 0,
        ttl: 300000 
      };

      this.init();
    }

    async init() {
      try {
        await this.fetchTimers();
        this.render();
        this.startCountdown();
      } catch (error) {
        console.error('Countdown timer error:', error);
      }
    }

    async fetchTimers() {
      const now = Date.now();
      if (this.cache.data && (now - this.cache.timestamp) < this.cache.ttl) {
        this.timers = this.cache.data;
        return;
      }

      try {
        const params = new URLSearchParams({ shop: this.shop });
        if (this.productId) params.append('productId', this.productId);
        if (this.collectionId) params.append('collectionId', this.collectionId);
        
        const response = await fetch(`${this.apiBase}?${params.toString()}`, {
          headers: {
            'Accept': 'application/json',
          },
          cache: 'default'
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        this.timers = data.timers || [];

        this.cache.data = this.timers;
        this.cache.timestamp = now;
      } catch (error) {
        console.error('Failed to fetch timers:', error);
        this.timers = [];
      }
    }

    selectActiveTimer() {
      if (this.timers.length === 0) return null;

      const now = new Date();

      for (const timer of this.timers) {
        if (timer.type === 'fixed') {
          const endDate = new Date(timer.endDate);
          if (endDate > now) {
            return timer;
          }
        } else if (timer.type === 'evergreen') {
          const storageKey = `countdown_timer_${timer.id}`;
          const stored = localStorage.getItem(storageKey);

          if (!stored) {
            const expiry = Date.now() + (timer.duration * 1000);
            localStorage.setItem(storageKey, expiry.toString());
            return timer;
          } else {
            const expiry = parseInt(stored, 10);
            if (Date.now() < expiry) {
              return timer;
            } else {
              localStorage.removeItem(storageKey);
              const newExpiry = Date.now() + (timer.duration * 1000);
              localStorage.setItem(storageKey, newExpiry.toString());
              return timer;
            }
          }
        }
      }

      return null;
    }

    getTimeRemaining(timer) {
      let endTime;

      if (timer.type === 'fixed') {
        endTime = new Date(timer.endDate).getTime();
      } else if (timer.type === 'evergreen') {
        const storageKey = `countdown_timer_${timer.id}`;
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          endTime = parseInt(stored, 10);
        } else {
          return null;
        }
      }

      const now = Date.now();
      const remaining = endTime - now;

      if (remaining <= 0) {
        if (timer.type === 'evergreen') {
          const storageKey = `countdown_timer_${timer.id}`;
          localStorage.removeItem(storageKey);
          this.fetchTimers().then(() => {
            this.activeTimer = this.selectActiveTimer();
            this.render();
          });
        }
        return null;
      }

      return {
        total: remaining,
        days: Math.floor(remaining / (1000 * 60 * 60 * 24)),
        hours: Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((remaining % (1000 * 60)) / 1000)
      };
    }

    formatTime(value) {
      return String(value).padStart(2, '0');
    }

    render() {
      this.activeTimer = this.selectActiveTimer();

      if (!this.activeTimer) {
        this.container.style.display = 'none';
        return;
      }

      const timeRemaining = this.getTimeRemaining(this.activeTimer);

      if (!timeRemaining) {
        this.container.style.display = 'none';
        return;
      }

      const container = this.container.querySelector('.countdown-timer-container');
      if (container) {
        container.style.backgroundColor = this.activeTimer.backgroundColor;
        container.style.color = this.activeTimer.textColor;
      }

      const messageEl = this.container.querySelector('.countdown-timer-message');
      if (messageEl) {
        messageEl.textContent = this.activeTimer.message;
      }

      const updateValue = (selector, value) => {
        const el = this.container.querySelector(selector);
        if (el) {
          el.textContent = this.formatTime(value);
        }
      };

      updateValue('.countdown-days .countdown-value', timeRemaining.days);
      updateValue('.countdown-hours .countdown-value', timeRemaining.hours);
      updateValue('.countdown-minutes .countdown-value', timeRemaining.minutes);
      updateValue('.countdown-seconds .countdown-value', timeRemaining.seconds);

      this.container.style.display = 'block';

      if (timeRemaining.total < 3600000) {
        this.container.classList.add('countdown-urgent');
      } else {
        this.container.classList.remove('countdown-urgent');
      }
    }

    startCountdown() {
      this.intervalId = setInterval(() => {
        this.render();
      }, 1000);

      setInterval(() => {
        this.fetchTimers().then(() => {
          this.render();
        });
      }, 300000);
    }

    destroy() {
      if (this.intervalId) {
        clearInterval(this.intervalId);
      }
    }
  }

  function initTimers() {
    const containers = document.querySelectorAll('.countdown-timer-widget');
    const timers = [];

    containers.forEach(container => {
      try {
        const timer = new CountdownTimer(container);
        timers.push(timer);
      } catch (error) {
        console.error('Error initializing countdown timer:', error);
      }
    });

    window.addEventListener('beforeunload', () => {
      timers.forEach(timer => timer.destroy());
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTimers);
  } else {
    initTimers();
  }
})();
