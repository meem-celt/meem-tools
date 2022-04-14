import { DomSanitizer } from '@angular/platform-browser'
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'iconHtml'
})
export class IconHtmlPipe implements PipeTransform {
  currencyFormat: string;
  constructor(private sanitized: DomSanitizer) { }
  transform(value: any, customClasses?: any): any {
    let html = '';
    switch (value) {
      case "campaign":
      case "Order":
        html = `
        <span class="icon2-campaign ${customClasses ? customClasses : ''}"></span>
        `
        break;
        
      case "proposal":
        html = `
        <span class="icon3-proposal ${customClasses ? customClasses : ''}"><span class="path1"></span><span class="path2"></span><span class="path3"></span><span class="path4"></span></span>
        `
        break;

      case "icon3-proposal":
        html = `
        <span class="icon3-proposal-nocolor ${customClasses ? customClasses : ''}"><span class="path1"></span><span class="path2"></span><span class="path3"></span><span class="path4" style="color: #fff"></span></span>
        `
        break;

      case "goal":
        html = `
        <span class="icon2-goals ic-16 ${customClasses ? customClasses : ''}"></span>
        `
        break;

      case "proposal-line-item":
      case "proposal line item":
        html = `
        <div class="icon3-proposal-line-item px-1 d-flex ${customClasses ? customClasses : ''}"><span
            class="path1"></span><span class="path2"></span><span class="path3"></span><span
            class="path4"></span><span class="path5"></span></div>
        `
        break;

      case "LineItem":
      case "Line Item":
      case "icon2-line-item":
        html = `
        <span class="icon2-line-item ${customClasses ? customClasses : ''}"></span>
        `
        break;

      case "Advertiser":
        html = `
          <span class="icon2-advertiser ${customClasses ? customClasses : ''}"></span>
          `
        break;

      case "Brand":
        html = `
            <span class="icon2-brand ${customClasses ? customClasses : ''}"></span>
            `
        break;

      case "Agency":
      case "Master Agency":
        html = `
            <span class="icon2-agency  ${customClasses ? customClasses : ''}"></span>
            `
        break;
      
      case "Queued":
      case "queued":
      case "QUEUED":    
        html = `
            <span class="icon3-pending-in-queue ${customClasses ? customClasses : ''}"></span>
            `
        break;
        
      case "Failed":
      case "failed":
      case "FAILED":          
        html = `
            <span class="icon3-rejected  ${customClasses ? customClasses : ''}"></span>
            `
        break;

      case "Ready":
      case "ready":
      case "READY":  
        html = `
        <span class="icon2-ready" style="font-size: 14px; ${customClasses ? customClasses : ''}"><span class="path1"></span><span class="path2"></span></span>
            `
        break;  

      case "Success":
      case "success":
      case "SUCCESS":  
        html = `
        <span class="icon2-ready" style="font-size: 14px; ${customClasses ? customClasses : ''}"><span class="path1"></span><span class="path2"></span></span>
            `
        break;  
        
      case "Inventory Available":
      case "Goal Available": 
        html = `
            <span class="icon2-ready" style="font-size: 14px; ${customClasses ? customClasses : ''}"><span class="path1"></span><span class="path2"></span></span>
            `
        break; 
        
          
      case "Inventory Not Available":
      case "Goal Not Available":
        html = `
        <span class="icon2-failed" style="font-size: 14px; ${customClasses ? customClasses : ''}"><span class="path1"></span><span class="path2"></span><span class="path3"></span></span>
            `
        break;       
        

      case "lead":
      case "icon2-leads":
      case "Brief":
      case "I/O":
          html = `
              <span class="icon2-leads  ${customClasses ? customClasses : ''}"></span>
              `
          break;

      case "icon2-campaign":
        html = `
            <span class="icon2-campaign  ${customClasses ? customClasses : ''}"></span>
            `
        break;

      case 'Vast Redirect Creative':
        html = `
            <span class="icon2-link  ${customClasses ? customClasses : ''}"></span>
            `;
        break;
  
      case 'Image Creative':
        html = `
            <span class="icon2-image  ${customClasses ? customClasses : ''}"></span>
            `;
        break;
        
      default:
        html = `
            <div class=" ${customClasses ? customClasses : ''}"></div>
            `
        break;
    }
    return this.sanitized.bypassSecurityTrustHtml(html);
  }

}
