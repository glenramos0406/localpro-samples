(function () {
  const app = document.getElementById('localpro-app');
  if (!app) {
    return;
  }

  app.querySelectorAll('[data-color-pair]').forEach(function (picker) {
    const input = document.getElementById(picker.getAttribute('data-color-pair'));
    if (!input) {
      return;
    }
    picker.addEventListener('input', function () {
      input.value = picker.value;
    });
    input.addEventListener('input', function () {
      if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(input.value)) {
        picker.value = input.value;
      }
    });
  });

  function bindMedia(button) {
    button.addEventListener('click', function (event) {
      event.preventDefault();
      const target = document.getElementById(button.getAttribute('data-target'));
      const preview = document.getElementById(button.getAttribute('data-preview'));
      const frame = window.wp.media({ title: 'Choose image', multiple: false, library: { type: 'image' } });
      frame.on('select', function () {
        const attachment = frame.state().get('selection').first().toJSON();
        if (target) {
          target.value = attachment.id;
        }
        if (preview) {
          const thumb = attachment.sizes && attachment.sizes.thumbnail ? attachment.sizes.thumbnail.url : attachment.url;
          const img = document.createElement('img');
          img.src = thumb;
          img.alt = '';
          preview.replaceChildren(img);
        }
      });
      frame.open();
    });
  }

  app.querySelectorAll('[data-media-pick]').forEach(bindMedia);
  app.querySelectorAll('[data-media-clear]').forEach(function (button) {
    button.addEventListener('click', function () {
      const target = document.getElementById(button.getAttribute('data-target'));
      const preview = document.getElementById(button.getAttribute('data-preview'));
      if (target) {
        target.value = '0';
      }
      if (preview) {
        preview.innerHTML = '';
      }
    });
  });

  app.querySelectorAll('[data-settings-repeater]').forEach(function (wrap) {
    const rows = wrap.querySelector('.lp-repeater__rows');
    const add = wrap.querySelector('[data-add-row]');
    wrap.addEventListener('click', function (event) {
      if (event.target.matches('[data-remove-row]')) {
        const row = event.target.closest('.lp-repeater__row');
        if (row && rows.children.length > 1) {
          row.remove();
        } else if (row) {
          row.querySelectorAll('input, textarea').forEach(function (field) {
            field.value = '';
          });
        }
      }
    });
    if (add && rows) {
      add.addEventListener('click', function () {
        const clone = rows.lastElementChild.cloneNode(true);
        const index = rows.children.length;
        clone.querySelectorAll('input, textarea').forEach(function (field) {
          field.value = '';
          field.name = field.name.replace(/\[\d+\]/, '[' + index + ']');
        });
        rows.appendChild(clone);
      });
    }
  });
})();
