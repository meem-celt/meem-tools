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
        const maxValue = NumberFormat.nFormatter(value['right'], 0, this.currencyFormat);
        const leftValue = NumberFormat.nFormatter(value['left'], 0, this.currencyFormat, maxValue['si']);
        html = `
          <div class="progress" style="height:4px; pointer-events: none;">
              <div class="progress-bar" style="width:` + value['barPercentage'] + `%;height:4px;"></div>
          </div>
          <div class="progress-labels">
              <div class="t-10 d-color">` + leftValue + ' ' + maxValue['si'].symbol + `</div>
              <span class="t-10 l-color">` + value['mid'] + `</span>
              <div class="t-10 d-color">` + maxValue['value'] + ' ' + maxValue['si'].symbol +`</div>
          </div>
          `;
        break;
      
      case "path1":
        html = `
            <div class="d-flex align-items-center">
                <i class="icon">
                  <span class="icon-Status-1 icon-status" style="font-size: 16px;">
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
      
        case "path2":
          html = `
              <div class="d-flex align-items-center">
                  <i class="icon">
                    <span class="icon-Status-2 icon-status" style="font-size: 16px;">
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
        
          case "path3":
            html = `
                <div class="d-flex align-items-center">
                    <i class="icon">
                      <span class="icon-Status-3 icon-status" style="font-size: 16px;">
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

            case "path4":
              html = `
                  <div class="d-flex align-items-center">
                      <i class="icon">
                        <span class="icon-Status-4 icon-status" style="font-size: 16px;">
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

              case "path5":
                html = `
                    <div class="d-flex align-items-center">
                        <i class="icon">
                          <span class="icon-Status-5 icon-status" style="font-size: 16px;">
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
              
                case "path6":
                  html = `
                      <div class="d-flex align-items-center">
                          <i class="icon">
                            <span class="icon-Status-6 icon-status" style="font-size: 16px;">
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
                
                  case "pushed":
                    html = `
                        <div class="d-flex align-items-center ml-1">
                          <div>
                            <i class="icon">
                              <span class="icon-pushed" style="font-size: 16px;"></span>
                            </i>
                          </div>
                          <div class="d-flex flex-column ml-2">
                              <span class="t-12 d-color"> `+ value['text'] +` </span>
                              <span class="t-10 l-color"> `+ value['sub-text'] +` </span>
                          </div>
                        </div>
                    `
                    break;
                  
                  case "pending":
                    html = `
                        <div class="d-flex align-items-center ml-1">
                          <div>
                            <i class="icon">
                              <span class="icon-pending" style="font-size: 16px;"></span>
                            </i>
                          </div>
                          <div class="d-flex flex-column ml-2">
                              <span class="t-12 d-color"> `+ value['text'] +` </span>
                              <span class="t-10 l-color"> `+ value['sub-text'] +` </span>
                          </div>
                        </div>
                    `
                    break;
                  
                  case "pending-push":
                    html = `
                        <div class="d-flex align-items-center ml-1">
                          <div>
                            <i class="icon">
                              <span class="icon-pending-push" style="font-size: 16px;"></span>
                            </i>
                          </div>
                          <div class="d-flex flex-column ml-2">
                              <span class="t-12 d-color"> `+ value['text'] +` </span>
                              <span class="t-10 l-color"> `+ value['sub-text'] +` </span>
                          </div>
                        </div>
                    `
                    break;

                  case "partially-pushed":
                    html = `
                        <div class="d-flex align-items-center ml-1">
                          <div>
                            <i class="icon">
                              <span class="icon-partially-pushed" style="font-size: 16px;"></span>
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

}
