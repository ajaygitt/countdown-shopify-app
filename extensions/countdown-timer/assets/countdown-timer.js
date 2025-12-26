/**
 * Countdown Timer Widget
 * Lightweight Preact-based countdown timer for Shopify storefront
 * ~15KB gzipped target
 */

(function() {
  'use strict';

  console.log("extensions countdown-timer.js loaded");
  // Minimal Preact-like implementation for size optimization
  // Using vanilla JS to keep bundle size small

  class CountdownTimer {
    constructor(container) {
      this.container = container;
      this.shop = container.dataset.shop;
      this.productId = container.dataset.productId || null;
      this.collectionId = container.dataset.collectionId || null;
      this.position = container.dataset.position || 'top';
      // Get API URL from data attribute or use default
      // Default to backend API URL from environment or localhost
      const backendUrl = "https://477wqb22-3009.use.devtunnels.ms";
      this.apiBase =  `${backendUrl}/api/timers/public`;
      this.timers = [];
      this.activeTimer = null;
      this.intervalId = null;
      this.cache = {
        data: null,
        timestamp: 0,
        ttl: 300000 // 5 minutes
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
      // Check cache first
      const now = Date.now();
      if (this.cache.data && (now - this.cache.timestamp) < this.cache.ttl) {
        this.timers = this.cache.data;
        return;
      }

      try {
        const params = new URLSearchParams({ shop: this.shop });
        if (this.productId) params.append('productId', this.productId);
        if (this.collectionId) params.append('collectionId', this.collectionId);
        
        console.log("Im going to featch the time")
        const response = await fetch(`https://477wqb22-3009.use.devtunnels.ms/api/timers/public?${params.toString()}`, {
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

        // Update cache
        this.cache.data = this.timers;
        this.cache.timestamp = now;
      } catch (error) {
        console.error('Failed to fetch timers:', error);
        this.timers = [];
      }
    }

    selectActiveTimer() {
      if (this.timers.length === 0) return null;

      // For now, use the first active timer
      // In production, you might want to prioritize based on expiry time
      const now = new Date();

      for (const timer of this.timers) {
        if (timer.type === 'fixed') {
          const endDate = new Date(timer.endDate);
          if (endDate > now) {
            return timer;
          }
        } else if (timer.type === 'evergreen') {
          // Check localStorage for evergreen timer
          const storageKey = `countdown_timer_${timer.id}`;
          const stored = localStorage.getItem(storageKey);

          if (!stored) {
            // First visit - set expiry time
            const expiry = Date.now() + (timer.duration * 1000);
            localStorage.setItem(storageKey, expiry.toString());
            return timer;
          } else {
            const expiry = parseInt(stored, 10);
            if (Date.now() < expiry) {
              return timer;
            } else {
              // Expired - reset for new session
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
        // Timer expired
        if (timer.type === 'evergreen') {
          // Reset evergreen timer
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

      // Apply timer styles
      const container = this.container.querySelector('.countdown-timer-container');
      if (container) {
        container.style.backgroundColor = this.activeTimer.backgroundColor;
        container.style.color = this.activeTimer.textColor;
      }

      // Update message
      const messageEl = this.container.querySelector('.countdown-timer-message');
      if (messageEl) {
        messageEl.textContent = this.activeTimer.message;
      }

      // Update countdown values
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

      // Show container
      this.container.style.display = 'block';

      // Add urgency class if less than 1 hour remaining
      if (timeRemaining.total < 3600000) {
        this.container.classList.add('countdown-urgent');
      } else {
        this.container.classList.remove('countdown-urgent');
      }
    }

    startCountdown() {
      // Update every second
      this.intervalId = setInterval(() => {
        this.render();
      }, 1000);

      // Refresh timer data every 5 minutes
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

  // Initialize all countdown timers on the page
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

    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
      timers.forEach(timer => timer.destroy());
    });
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTimers);
  } else {
    initTimers();
  }
})();

