(function (global) {
  'use strict';

  var App = global.App = global.App || {};

  var Router = {
    currentView: 'storefront', // storefront | dashboard

    init: function () {
      App.Store.init();
      var user = App.Store.getCurrentUser();
      if (user && !user.isCustomer()) {
        this.currentView = 'dashboard';
      } else {
        this.currentView = 'storefront';
      }

      global.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          App.UI.closeModal();
        }
      });

      this.render();
    },

    onAuthSuccess: function (loginResult) {
      if (loginResult && loginResult.redirectView === 'dashboard') {
        this.currentView = 'dashboard';
        App.StaffViews.state.section = 'overview';
      } else {
        this.currentView = 'storefront';
      }
      this.render();
    },

    go: function (viewName) {
      var user = App.Store.getCurrentUser();
      if (viewName === 'dashboard') {
        if (!user || user.isCustomer()) {
          App.UI.toast('Chỉ Nhân viên hoặc Quản lý mới được truy cập trang Quản trị.', 'error');
          this.currentView = 'storefront';
        } else {
          this.currentView = 'dashboard';
        }
      } else {
        this.currentView = 'storefront';
      }
      this.render();
      if (global.scrollTo) global.scrollTo(0, 0);
    },

    render: function () {
      var root = document.getElementById('app-root');
      if (!root) return;
      var user = App.Store.getCurrentUser();
      if (this.currentView === 'dashboard' && user && !user.isCustomer()) {
        App.StaffViews.render(root, user);
      } else {
        this.currentView = 'storefront';
        App.StorefrontViews.render(root);
      }
    }
  };

  App.Router = Router;

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function () {
      App.Router.init();
    });
  }
})(window);
