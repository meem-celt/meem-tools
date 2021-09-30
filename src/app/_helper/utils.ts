import { format } from 'date-fns';
import { storage } from 'firebase';
import { data } from 'jquery';

export class Utility {
  static validURL(str) {
    const pattern = new RegExp('^(https?:\\/\\/)?' + // protocol
      '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|' + // domain name
      '((\\d{1,3}\\.){3}\\d{1,3}))' + // OR ip (v4) address
      '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*' + // port and path
      '(\\?[;&a-z\\d%_.~+=-]*)?' + // query string
      '(\\#[-a-z\\d_]*)?$', 'i'); // fragment locator
    return !!pattern.test(str);
  }

  static getRandomColor() {
    let colors = ['#FF5252', '#FF9800', '#37DEFC'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  static camelCaseToSentenceCase(str) {
    let result = str.replace(/([A-Z])/g, " $1");
    let finalResult = result.charAt(0).toUpperCase() + result.slice(1);
    return finalResult;
  }

  static getTitleCase(string) {
    return string
      .replace(/([a-z])([A-Z])/g, function (allMatches, firstMatch, secondMatch) {
        return firstMatch + " " + secondMatch;
      })
      .toLowerCase()
      .replace(/([ -_]|^)(.)/g, function (allMatches, firstMatch, secondMatch) {
        return (firstMatch ? " " : "") + secondMatch.toUpperCase();
      });
  }

  static toISOLocal(d) {
    var z = n => ('0' + n).slice(-2);
    var zz = n => ('00' + n).slice(-3);
    var off = d.getTimezoneOffset();
    var sign = off < 0 ? '+' : '-';
    off = Math.abs(off);

    return d.getFullYear() + '-'
      + z(d.getMonth() + 1) + '-' +
      z(d.getDate()) + 'T' +
      z(d.getHours()) + ':' +
      z(d.getMinutes()) + ':' +
      z(d.getSeconds()) + '.' +
      zz(d.getMilliseconds()) +
      sign + z(off / 60 | 0) + ':' + z(off % 60);
  }

  static dateFormatting(date) {
    if (date) {
      let dates = [];
      if (typeof (date) === 'object') {
        date = format(date, 'yyyy-MM-dd')
      }
      date = date.split(',');
      if (date.length == 2 || date.length == 1) {
        date.forEach(date => {
          if (new Date(date)) {
            dates.push(format(new Date(date), "dd MMM").concat(" '", format(new Date(date), "yy")));
          }
        });
        return dates.join(" - ")
      } else {
        return null;
      }
    }
  }

  static monthFormatting(date) {
    if (date) {
      let dates = [];
      date = date.split(',');
      if (date.length == 2 || date.length == 1) {
        date.forEach(date => {
          if (new Date(date)) {
            dates.push(format(new Date(date), "MMM").concat(" '", format(new Date(date), "yy")));
          }
        });
        return dates.join(" - ")
      } else {
        return null;
      }
    }
  }


  static dateFormattingToDjangoStyle(date) {
    return new Date(date).toISOString().split('T')[0];
  }

  static isPostiveNumber(value) {
    return /^\d+$/.test(value);
  }

  static resolve(path, obj = self, separator = '.') {
    const properties = Array.isArray(path) ? path : path.split(separator)
    return properties.reduce((prev, curr) => prev && prev[curr], obj)
  }

  static renameKeyWithNewName(keysConfig, data) {
    let newData = {};
    if (keysConfig && Object.keys(keysConfig).length > 0) {
      Object.keys(keysConfig).forEach(key => {
        if (data.hasOwnProperty(key) && data[key] && keysConfig[key]) {
          newData[keysConfig[key]] = data[key];
        } else if (key.includes("__")) {
          let actualKey = key.split("__")[1];
          let actualObj = key.split("__")[0];
          if(data.hasOwnProperty(actualObj) && data[actualObj] && data[actualObj][actualKey] && keysConfig[key]) {
            newData[keysConfig[key]] = data[actualObj][actualKey];
          }
        }
      });
    }
    return newData;
  }

  static byString(o, s) {
    s = s.replace(/\[(\w+)\]/g, '.$1'); // convert indexes to properties
    s = s.replace(/^\./, '');           // strip a leading dot
    var a = s.split('.');
    for (var i = 0, n = a.length; i < n; ++i) {
      var k = a[i];
      if (k in o) {
        o = o[k];
      } else {
        return;
      }
    }
    return o;
  }

  static getLeadFromMetaFieldForCurrencyExchange(fields, form) {
    if (fields.metaData && fields.metaData.hasOwnProperty('appendCurrency')) {
      let lead;
      switch (fields.metaData['appendCurrency']['type']) {
        case "localStorage":
          lead = JSON.parse(localStorage.getItem(fields.metaData['appendCurrency']['storageKey']));
          break;
        case "sessionStorage":
          lead = JSON.parse(sessionStorage.getItem(fields.metaData['appendCurrency']['storageKey']));
          break;
        case "form":
          lead =form.controls[fields.metaData['appendCurrency']['key']].value;
          break;
      }
      if (lead && fields.metaData['appendCurrency'].hasOwnProperty('key') && fields.metaData['appendCurrency']['key']) {
        lead = lead[fields.metaData['appendCurrency']['key']];
      }
      if (lead && lead.hasOwnProperty("id") && lead['id']) {
        lead = lead['id'];
      }
      return lead;
    }
  }

  static fetchFieldValueFromStorage(key, storageKey, storageType, form=null) {
    if (storageType) {
      let value;
      switch (storageType) {
        case "localStorage":
          value = JSON.parse(localStorage.getItem(storageKey));
          break;
        case "sessionStorage":
          value = JSON.parse(sessionStorage.getItem(storageKey));
          break;
        case "form":
          if (form && storageKey && (storageKey in form.controls)){
            value = form.controls[storageKey].value;
            break;
          }
      }
      if (value && key) {
        value = value[key];
      }
      if (value && value.hasOwnProperty("id") && value['id']) {
        value = value['id'];
      }
      return value;
    }
  }

  static deepEqual(x, y) {
    return (x && y && typeof x === 'object' && typeof y === 'object') ?
      (Object.keys(x).length === Object.keys(y).length) &&
        Object.keys(x).reduce(function(isEqual, key) {
          return isEqual && this.deepEqual(x[key], y[key]);
        }, true) : (x === y);
  }

}