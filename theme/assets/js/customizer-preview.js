(function (api) {
  function luminance(hex) {
    const value = hex.replace('#', '');
    const channels = [0, 2, 4].map(function (index) {
      const channel = parseInt(value.substr(index, 2), 16) / 255;
      return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  }

  function contrast(a, b) {
    const light = Math.max(luminance(a), luminance(b));
    const dark = Math.min(luminance(a), luminance(b));
    return (light + 0.05) / (dark + 0.05);
  }

  function inkFor(bg) {
    return contrast(bg, '#14243A') >= contrast(bg, '#ffffff') ? '#14243A' : '#ffffff';
  }

  function readable(hex) {
    let color = hex;
    for (let i = 0; i < 8; i += 1) {
      if (contrast(color, '#ffffff') >= 4.5) {
        return color;
      }
      const channels = [0, 2, 4].map(function (index) {
        return Math.round(parseInt(color.substr(index + 1, 2), 16) * 0.82);
      });
      color = '#' + channels.map(function (channel) { return channel.toString(16).padStart(2, '0'); }).join('');
    }
    return '#14243A';
  }

  const root = document.documentElement;
  const colors = {
    primary_color: '--lp-navy',
    secondary_color: '--lp-blue',
    accent_color: '--lp-accent',
    text_color: '--lp-ink',
  };

  Object.keys(colors).forEach(function (key) {
    api('localpro_settings[' + key + ']', function (setting) {
      setting.bind(function (value) {
        if (!value) {
          return;
        }
        root.style.setProperty(colors[key], value);
        const primary = api('localpro_settings[primary_color]').get();
        const accent = api('localpro_settings[accent_color]').get();
        const secondary = api('localpro_settings[secondary_color]').get();
        if (primary) {
          root.style.setProperty('--lp-on-navy', inkFor(primary));
        }
        if (accent) {
          root.style.setProperty('--lp-on-accent', inkFor(accent));
        }
        if (secondary) {
          root.style.setProperty('--lp-link', readable(secondary));
        }
      });
    });
  });

  ['hero_headline', 'hero_description', 'hero_kicker', 'announcement_text'].forEach(function (key) {
    api('localpro_settings[' + key + ']', function (setting) {
      setting.bind(function (value) {
        document.querySelectorAll('[data-lp="' + key.replace('hero_', 'hero-').replace('_', '-') + '"]').forEach(function (node) {
          node.textContent = value;
        });
        if (key === 'hero_headline') {
          document.querySelectorAll('[data-lp="hero-headline"]').forEach(function (node) {
            node.textContent = value;
          });
        }
        if (key === 'hero_description') {
          document.querySelectorAll('[data-lp="hero-description"]').forEach(function (node) {
            node.textContent = value;
          });
        }
      });
    });
  });
})(wp.customize);
