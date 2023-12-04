import { add, toDate } from 'date-fns/esm';
import { endOfMonth, format, lastDayOfWeek, startOfMonth, startOfTomorrow } from 'date-fns/esm';
import { UtilsService } from 'src/app/_services/utils.service';
import { min, max } from 'date-fns/esm';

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

  static getRandomColor(colors?) {
    colors = colors ? colors : ['#FF5252', '#FF9800', '#37DEFC'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  static getRandomNumberBetween(min = 1, max = 1000) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  static camelCaseToSentenceCase(str) {
    let result = str.replace(/([A-Z])/g, " $1");
    let finalResult = result.charAt(0).toUpperCase() + result.slice(1);
    return finalResult;
  }

  static getIdAndUrl(url) {
    const urls = url.split("/");
    if (Number.isInteger(Number(urls[urls.length - 1]))) {
      url = urls.splice(0, urls.length - 1).join("/");
      return [url, urls[urls.length - 1]]
    } else {
      url = urls.join("/");
      return [url, null];
    }
  }

  static getUrlasciiEnoded(url: string) {
    return decodeURI(url.replace(/\(/g, "%5C%28").replace(/\)/g, "%5C%29").replace(/\%5B/g, "%5C%5B").replace(/\%5D/g, "%5C%5D").replace(/\%7B/g, "%5C%7B").replace(/\%7D/g, "%5C%7D").replace(/\./g, "%5C%2E"));
  }

  static convertStrToHexColorCode(str: string) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    let colour = '#';
    for (let i = 0; i < 3; i++) {
      var value = (hash >> (i * 8)) & 0xFF;
      colour += ('00' + value.toString(16)).substr(-2);
    }
    return colour;
  }

  static calculateMetadataTableWidth(count) {
    let width = 'ps-0 ';
    if (count >= 12 && count <= 14) {
      document.documentElement.style.setProperty('--cards-columns-count', '5');
      width += 'col-8';
    }
    else if (count >= 15 && count <= 17) {
      document.documentElement.style.setProperty('--cards-columns-count', '6');
      width += 'col-9';
    }
    else if (count >= 18 && count <= 20) {
      document.documentElement.style.setProperty('--cards-columns-count', '7');
      width += 'col-10';
    }
    else if (count >= 21 && count <= 23) {
      document.documentElement.style.setProperty('--cards-columns-count', '8');
      width += 'col-12';
    }
    return width;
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
      date = date.replace(/\s/g, "");  // remove extra space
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

  static dateTimeFormatting(dates) {
    let newDates = [];

    if (dates && dates.length > 0) {
      dates.forEach(date => {
        if (new Date(date)) {
          newDates.push(format(new Date(date), "dd MMM").concat(" '", format(new Date(date), "yy")).concat(" ", format(new Date(date), "hh:mm aaaaa'M'").toUpperCase()));
        }
      });
      return newDates.join(" - ");
    } else {
      return null;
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

  static yearFormatting(date: any) {
    if (date) {
      let dates = [];
      date = date.split(',');
      if (date.length == 2 || date.length == 1) {
        date.forEach(date => {
          if (new Date(date)) {
            dates.push(format(new Date(date), "yyyy"));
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

  static isObjectEmpty(obj: any, ignoreKeys=[]): boolean {
    let isEmpty = true;
    for(let key in obj) {
      if(obj[key] && !ignoreKeys.includes(key)) {
        isEmpty = false;
        break;
      }
    }
    return isEmpty;
  }

  static resolve(path, obj = self, separator = '.') {
    const properties = Array.isArray(path) ? path : path.split(separator)
    return properties.reduce((prev, curr) => prev && prev[curr], obj)
  }

  static renameKeyWithNewName(keysConfig, data, isSkipSplitArr = []) {
    let newData = {};
    if (keysConfig && Object.keys(keysConfig).length > 0) {
      Object.keys(keysConfig).forEach(key => {
        let newSingleData = this.byString(data, key.replace('__', '.'));
        if (keysConfig[key].includes('__') && !isSkipSplitArr.includes(keysConfig[key])) {
          let keys = keysConfig[key].split('__');
          if (!newData?.[keys[0]]) {
            newData[keys[0]] = {};
          }
          if (keys.length == 2) {
            newData[keys[0]][keys[1]] = newSingleData;
          } else {
            if (!newData[keys[0]]?.[keys[1]]) {
              newData[keys[0]][keys[1]] = {};
            }
            newData[keys[0]][keys[1]][keys[2]] = newSingleData;
          }
        } else {
          newData[keysConfig[key]] = newSingleData;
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
      if (o && typeof o === "object" && k in o) {
        o = o[k];
      } else {
        return;
      }
    }
    return o;
  }

  static flattenArrayToDictUsingKeyValueInEachDict(data, key) {
    let resultData = {};
    data.forEach(el => {
      if (el.hasOwnProperty(key)) {
        const keyName = el[key];
        Object.keys(el).forEach(k => {
          if (k !== key) {
            resultData[keyName + "_" + k] = el[k];
          }
        });
      }
    });
    return resultData;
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
          lead = form.controls[fields.metaData['appendCurrency']['key']].value;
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

  static fetchFieldValueFromStorage(key, storageKey, storageType, form = null) {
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
          if (form && storageKey && (storageKey in form.controls)) {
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
      Object.keys(x).reduce(function (isEqual, key) {
        return isEqual && Utility.deepEqual(x[key], y[key]);
      }, true) : (x === y);
  }

  static arrayDeepEqual(x, y) {
    if (Array.isArray(x) && Array.isArray(y) && x.length == y.length) {
      let checkEqual = [];
      for (let i = 0; i < x.length; i++) {
        checkEqual.push(this.deepEqual(x[i], y[i]));
      }
      return !checkEqual.includes(false);
    } else {
      return false;
    }
  }


  static listFilterUsingParams(list, params) {
    return list.filter(function (item) {
      for (var key in params) {
        if (item[key] === undefined || item[key]['id'] != params[key])
          return false;
      }
      return true;
    });
  }

  static getIdFromObject(value) {
    if (Number.isInteger(value)) {
      return value;
    } else if (value && value.hasOwnProperty("id")) {
      return value["id"]
    }
    return null;
  }

  static checkIfImage(filename) {
    if (filename) {
      if (!filename.match(/.(jpg|jpeg|png|gif)$/i)) {
        return false;
      } else {
        return true;
      }
    }
  }

  static getValueFromInfiniteDepth(key: string, obj: any): any {
    let value = '';
    if (obj && Object.keys(obj).length) {
      let keyArray = key.split('__');
      if (keyArray) {
        keyArray.forEach(key => {
          if (obj[key] || obj[key] === 0) {
            value = obj[key];
            obj = value;
          } else {
            obj = {};
          }
        });
      }
    }
    if (!Array.isArray(value) && typeof value == 'object') {
      value = '';
    }
    return value;
  }

  static setDateFormatBasedOnString(dateString) {
    let date;
    switch (dateString) {
      case ('today'):
        date = format(new Date(), 'yyyy-MM-dd');
        return date;

      case ('tomorrow'):
        date = format(startOfTomorrow(), 'yyyy-MM-dd');
        return date;

      case ('weekend'):
        const startOfWeek = lastDayOfWeek(new Date());
        date = [format(startOfWeek, 'yyyy-MM-dd'), format(new Date(lastDayOfWeek(new Date(), { weekStartsOn: 1 })), 'yyyy-MM-dd')];
        return date;

      case ('currentMonth'):
        date = [format(startOfMonth(new Date()), 'yyyy-MM-dd'), format(endOfMonth(new Date()), 'yyyy-MM-dd')];
        return date;
      
      case('currentYear'):
        date = [format(new Date(), 'yyyy-MM-dd'), format(toDate(add(new Date(), { days: 365 })), 'yyyy-MM-dd')];
        return date;
        
    }
    return date;
  }

  static addUniqueName(name: string, type: string) {
    let count = 0;
    let slicedChar: any = name;
    if (type == 'dateTimeStamp') {
      let todaysDate = new Date();
      let formattedDate = `${todaysDate.getDate()}${todaysDate.getMonth() + 1}${todaysDate.getFullYear()}${todaysDate.getSeconds()}`;
      return `${name}_${formattedDate}`;
    } else if (type == 'underscore_1') {
      if (slicedChar.includes('_') && slicedChar.split('_') && !isNaN(slicedChar.split('_')[slicedChar.split('_').length - 1])) {
        name = slicedChar.split('_')?.splice(0, slicedChar.split('_').length - 1)?.join(',');
        count = slicedChar.split('_')?.slice(-1)?.join(',');
      }
      count++;
      return `${name}_${count}`;
    }
  }

  static downloadFile(url) {
    let a = document.createElement("a");
    document.body.appendChild(a);
    a.href = url;
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  static downloadFileFromAPI(response, value) {
    var newBlob = new Blob([response]);
    // For other browsers: 
    // Create a link pointing to the ObjectURL containing the blob.
    const downloadData = window.URL.createObjectURL(newBlob);

    var link = document.createElement('a');
    link.href = downloadData;
    link.download = `${value.file_name}.${value.format}`;
    // this is necessary as link.click() does not work on the latest firefox
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

    setTimeout(function () {
      // For Firefox it is necessary to delay revoking the ObjectURL
      window.URL.revokeObjectURL(response);
      link.remove();
    }, 100);
  }

  static isArray(value) {
    if (Array.isArray(value)) {
      return true;
    }
    return false;
  }

  static isValidDate(date) {
    return !isNaN(Date.parse(date));
  }

  static dateFormat(data) {
    return new Date(data.getTime() - data.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
  }
  
  static preventDefault(e) {
    e.preventDefault();
    e.stopPropagation();
  };

  static addRemoveEventListener(isListenerToBeAdded: boolean = false) {
    if (isListenerToBeAdded) {
      window.addEventListener('wheel', this.preventDefault, { passive: false });
      window.addEventListener('mousewheel', this.preventDefault, { passive: false });
    } else {
      window.removeEventListener('wheel', this.preventDefault);
      window.removeEventListener('mousewheel', this.preventDefault);
    }
  }

  static includeKeysFromJSON(data, includeKeysFromJSON) {
    return Object.entries(data).filter(entry => (includeKeysFromJSON).includes(entry[0])).reduce((accum, [k, v]) => { accum[k] = v; return accum; }, {});
  }

  static excludeKeysFromJSON(data, excludeKeysFromJSON) {
    return Object.entries(data).filter(entry => !(excludeKeysFromJSON).includes(entry[0])).reduce((accum, [k, v]) => { accum[k] = v; return accum; }, {});
  }

  static getTextWidth(text, fontSize) {
      let element = document.createElement('canvas');
      let context = element.getContext('2d');
      context.font = `${fontSize} sans-serif`;
      return context.measureText(text).width;
  }

  static getRelativePositionWRTParent(parentRef, childRef) {
    let relativePos = {};
    if(parentRef && childRef) {
      const parentPos = parentRef.getBoundingClientRect();
      const childPos  = childRef.getBoundingClientRect();
      relativePos['top']    = childPos.top - parentPos.top,
      relativePos['right']  = childPos.right - parentPos.right,
      relativePos['bottom'] = childPos.bottom - parentPos.bottom,
      relativePos['left']   = childPos.left - parentPos.left;
    }
    return relativePos;
  }

  static checkIfMandatoryKeysHasData(meta, rawValue) {
    return !meta.some(key => (rawValue?.[key] === undefined || rawValue?.[key] === null));
  }
  
  static getMinOrMaxDate(data, key, type) {
    let date;
    if (Array.isArray(data) && data.length > 0) {
      date = type === 'min' ? min(data.map(el => new Date(el[key]))) : max(data.map(el => new Date(el[key])));
      date = new Date(date) && date !== 'Invalid Date' ? new Date(date.getTime() - date.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0] : '';
    }
    return date;
  }

  static protectedEval(evalCode, value?) {
    return eval(evalCode);
  }

  static checkIfNullOrUndefined(value) {
    return value === null || value === undefined;
  }
  
}
