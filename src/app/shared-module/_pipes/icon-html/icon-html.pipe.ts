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
        <span class="icon2-goals ${customClasses ? customClasses : ''}"></span>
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
      case "lineItem":
        html = `
        <span class="icon2-line-item ${customClasses ? customClasses : ''}"></span>
        `
        break;

      case "Advertiser":
      case "advertiser": 
        html = `
          <span class="icon2-advertiser ${customClasses ? customClasses : ''}"></span>
          `
        break;

      case "Brand":
      case "brand":  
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
      case "paused":   
        html = `
            <span class="icon3-pending-in-queue ${customClasses ? customClasses : ''}"></span>
            `
        break;
        
      case "Failed":
      case "failed":
      case "FAILED": 
      case "Rejected":      
      case "Invalid":   
        html = `
            <span class="icon3-rejected ${customClasses ? customClasses : ''}"></span>
            `
        break;

      case "Pending Approval":
      case "not_sent_for_approval":
      html = `
          <span class="icon2-pending ${customClasses ? customClasses : ''}"></span>
          `
        break;

      case "Approved":
      html = `
          <span class="icon-approved ${customClasses ? customClasses : ''}"></span>
          `
        break;

      case "Pending Push":
      case "future_live_goals_created_and_not_pushed":
      html = `
          <span class="icon2-pending-pushed ${customClasses ? customClasses : ''}"></span>
          `
        break;

      case "Partially Pushed":
      html = `
          <span class="icon2-partially-pushed ${customClasses ? customClasses : ''}"></span>
          `
        break;

      case "Pushed":
      case "future_live_goals_created_and_pushed":
      html = `
          <span class="icon2-pushed ${customClasses ? customClasses : ''}"></span>
          `
        break;

      case "Ready":
      case "ready":
      case "READY":
      case "Success":
      case "success":
      case "SUCCESS":
      case "Inventory Available":
      case "Goal Available":
      case "Valid":
      case "on_track":
      case "completed_and_completely_delivered":
        html = `
            <span class="icon2-ready" style="font-size: 14px; ${customClasses ? customClasses : ''}"><span class="path1"></span><span class="path2"></span></span>
            `
        break; 
        
      case "Inventory Not Available":
      case "Goal Not Available":
      case "not_started_goals_not_created":
      case "future_live_goals_not_created":
      case "not_started_goals_created_and_pushed":
      case "not_started_goals_created_and_not_pushed":
        html = `
        <span class="icon2-failed" style="font-size: 14px; ${customClasses ? customClasses : ''}"><span class="path1"></span><span class="path2"></span><span class="path3"></span></span>
            `
        break;       
        
      case "lead":
      case "Brief":
      case "I/O":
          html = `
              <span class="icon2-leads  ${customClasses ? customClasses : ''}"></span>
              `
          break;

      case 'Ad':
      case 'Vast Redirect Creative':
      case 'Image Creative':
        html = `
            <span class="icon2-creatives  ${customClasses ? customClasses : ''}"></span>
            `;
        break;

      case 'triple-dot':
        html = `
            <span class="icon3-triple-icon ${customClasses ? customClasses : ''}"></span> 
              `;
        break;     

      case 'reportjob':
        html = `
            <span class="icon2-report ${customClasses ? customClasses : ''}"></span> 
              `;
        break;       

      case 'Ticket':
      case 'ticket':
        html = `
            <span class="icon3-ticket ${customClasses ? customClasses : ''}"></span> 
              `;
        break;

        case 'icon3-snoozed-notification':
        html = `
            <span class="icon3-snoozed-notification ${customClasses ? customClasses : ''} d-flex"
             style="font-size:30px;margin:-5px;">
              <span class="path1"></span><span class="path2"></span>
              <span class="path3"></span><span class="path4"></span>
            </span>
              `;
        break;  
        
        case 'Processing':
          html = `<div class="justify-content-center align-items-center spinner-loader"
                    style="min-height:10px;color: #707493">
                    <div class="spinner-border" style="width: 1rem; height: 1rem;" role="status"></div>
                  </div>`
          break;
        
        case 'error':
        case 'Error':
            html = `<span class="icon3-warning error-icon ic-16 ${customClasses ? customClasses : ''} "}>
                      <span class="path1"></span><span class="path2"></span><span class="path3"></span>
                    </span>`
            break;  
        case 'warning':
        case 'Warning':
        case 'under_delivering':
        case 'over_performing':
              html = `<span class="icon3-warning-circle" style="font-size: 14px;"><span class="path1"></span><span class="path2"></span><span class="path3"></span></span>`
              break;
      case 'dropdown-up':
        html = `<span class="icon2-dropdown-up"></span>`;
        break;
      case 'dropdown':
        html = `<span class="icon2-dropdown"></span>`;
        break;
      case 'info':
        html = `<span class="icon3-info-no-color"></span>`;
        break;
      case 'active_under_delivering':
        html = `<span class="icon3-under-delivery">
        </span>`;
        break;
      case 'active_over_performing':
          html = `<span class="icon3-over_performing"></span>`;
          break;
      case 'scheduled_not_created':
        html = `<span class="icon3-notcreated"></span>`;
        break;
      case 'scheduled_created_not_pushed':
        html = `<span class="icon3-scheduled_created_not_pushed"></span>`;
        break;
      case 'scheduled_created_pushed':
        html = `<span class="icon3-created-pushed"></span>`;
        break;
      case 'pause-circle':
        html = `<span class="icon3-pause-circle"></span>`;
        break;
      case 'noentry-circle':
        html = `<span class="icon3-noentry--circle"></span>`;
        break;
      case 'tick-circle':
        html = `<span class="icon3-tick-circle"></span>`;
        break;
      case 'alert-circle':
        html = `<span class="icon3-alert-circle"></span>`;
        break;
      case 'pending-created-not-pushed':
        html = `<span class="icon3-pending-created-not-pushed"></span>`;
        break;
      default:
        html = `
            <span class="${value} ${customClasses ? customClasses : ''} d-flex">
              <span class="path1"></span>
              <span class="path2"></span>
              <span class="path3"></span>
              <span class="path4"></span>
              <span class="path5"></span>
              <span class="path6"></span>
            </span>
            `
        break;
    }
    return this.sanitized.bypassSecurityTrustHtml(html);
  }
}
