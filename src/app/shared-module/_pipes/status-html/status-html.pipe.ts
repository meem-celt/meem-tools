import { DomSanitizer } from '@angular/platform-browser'
import { Pipe, PipeTransform } from '@angular/core';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { PrefrencesService } from 'src/app/_services/preferences.service';

@Pipe({
  name: 'statusHTML'
})
export class StatusHTMLPipe implements PipeTransform {
  currencyFormat: string;
  constructor(private sanitized: DomSanitizer,
    private preference: PrefrencesService) {
      this.preference.getPreferences().subscribe(result => {
        this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
      });
    }
  transform(value: any): any {
    let html = '';
    switch(value.type) {
      case "progressBar":
        const rightValue = NumberFormat.nFormatter(value['right'], 2, this.currencyFormat);
        const leftValue = NumberFormat.nFormatter(value['left'], 2, this.currencyFormat);
        html = `
          <div style="margin-left: 1px;">
            <div class="progress" style="height:4px; pointer-events: none; background-color: #d4d9f0;">
                <div class="progress-bar" style="width:` + value['barPercentage'] + `%;height:4px;border-radius: 50px;"></div>
            </div>
            <div class="progress-labels">
                <div class="t-10 d-color">` + this.checkNaN(leftValue['value']) + ' ' + leftValue['si'].symbol + `</div>
                <span class="t-10 l-color">` + this.checkUndefined(value['mid']) + `</span>
                <div class="t-10 d-color">` + this.checkNaN(rightValue['value']) + ' ' + rightValue['si'].symbol +`</div>
            </div>
          </div>
          `;
        break;
      
      case "pipeline":
        html = `
            <div class="d-flex align-items-center" style="margin-left: 1px;">
                <i class="icon">
                  <span class="` + value['icon'] + ` icon-status">
                    <span class="path1"></span>
                    <span class="path2"></span>
                    <span class="path3"></span>
                    <span class="path3"></span>
                    <span class="path4"></span>
                    <span class="path5"></span>
                    <span class="path6"></span>
                  </span>
                </i>
                <div class="ml-2">
                    <span class="t-12 d-color"> `+ value['text'] +` </span>
                </div>
            </div>
        `
        break;
      
        case "approvals":
          html = `
              <div class="d-flex align-items-center" style="margin-left: 1px;">
              <div>
                <i class="icon">
                  <span class=" `+ value['icon'] + `" style="font-size: 16px;"></span>
                </i>
              </div>
              <div class="d-flex flex-column ml-2">
                  <span class="t-12 d-color"> `+ value['text'] +` </span>
                  <span class="t-10 l-color"> `+ value['sub-text'] +` </span>
              </div>
            </div>
          `
          break;   
    }    
    return this.sanitized.bypassSecurityTrustHtml(html);
  }

  checkNaN(value) {
    console.log(value, typeof value);
    if (value.toString().toLowerCase() == 'nan' || !value || value == NaN) {
      return 0;
    }
    return value;
  }

  checkUndefined(value) {
    if(value === undefined) {
      return '';
    }
    return value;
  }

}
