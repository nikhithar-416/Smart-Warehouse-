/**
 * Central Reactive State Store for Smart Warehouse Platform
 */
import { initialSKUs, initialOrders, initialExceptions } from './initialData.js';
import { InventoryItem } from '../models/InventoryItem.js';
import { Order } from '../models/Order.js';
import { Exception } from '../models/Exception.js';
import { PriorityEngine } from '../engine/PriorityEngine.js';

const STORAGE_KEY = 'smart_warehouse_state_v1';

class Store {
  constructor() {
    this.listeners = [];
    this.state = this.loadInitialState();
  }

  loadInitialState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          inventory: parsed.inventory.map(item => new InventoryItem(item)),
          orders: parsed.orders.map(order => new Order(order)),
          exceptions: parsed.exceptions.map(exc => new Exception(exc)),
          currentView: parsed.currentView || 'dashboard',
          theme: parsed.theme || 'dark',
          searchQuery: '',
          selectedOrderId: null,
          selectedSku: null
        };
      } catch (err) {
        console.warn('Failed to parse saved state, resetting to initial mock data', err);
      }
    }

    return {
      inventory: initialSKUs.map(item => new InventoryItem(item)),
      orders: initialOrders.map(order => {
        // Calculate initial priority deterministically
        const prio = PriorityEngine.calculatePriority(order);
        order.priority = prio.level;
        order.priorityScore = prio.score;
        order.priorityReasons = prio.reasons;
        return new Order(order);
      }),
      exceptions: initialExceptions.map(exc => new Exception(exc)),
      currentView: 'dashboard',
      theme: 'dark',
      searchQuery: '',
      selectedOrderId: null,
      selectedSku: null
    };
  }

  getState() {
    return this.state;
  }

  setState(partialState) {
    this.state = {
      ...this.state,
      ...partialState
    };
    this.saveState();
    this.notify();
  }

  saveState() {
    try {
      const serializable = {
        inventory: this.state.inventory,
        orders: this.state.orders,
        exceptions: this.state.exceptions,
        currentView: this.state.currentView,
        theme: this.state.theme
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch (e) {
      console.error('Failed to save state to localStorage', e);
    }
  }

  resetToDefault() {
    localStorage.removeItem(STORAGE_KEY);
    this.state = {
      inventory: initialSKUs.map(item => new InventoryItem(item)),
      orders: initialOrders.map(order => {
        const prio = PriorityEngine.calculatePriority(order);
        order.priority = prio.level;
        order.priorityScore = prio.score;
        order.priorityReasons = prio.reasons;
        return new Order(order);
      }),
      exceptions: initialExceptions.map(exc => new Exception(exc)),
      currentView: this.state.currentView || 'dashboard',
      theme: this.state.theme || 'dark',
      searchQuery: '',
      selectedOrderId: null,
      selectedSku: null
    };
    this.saveState();
    this.notify();
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(listener => {
      try {
        listener(this.state);
      } catch (err) {
        console.error('Error in state listener', err);
      }
    });
  }
}

export const store = new Store();
