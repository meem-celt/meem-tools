import { DomSanitizer } from '@angular/platform-browser'
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'statusHTML'
})
export class StatusHTMLPipe implements PipeTransform {
  constructor(private sanitized: DomSanitizer) {}
  transform(value: any): any {
    let html = '';
    // console.log(value);
    // icon-pushed
    // icon-pending
    // icon-pending-push
    // html =  `
    //   <div class="container row">
    //       <i class="icon">
    //         <span class="icon-Status-2 icon-status">
    //           <span class="path1"></span>
    //           <span class="path2"></span>
    //           <span class="path3"></span>
    //           <span class="path3"></span>
    //           <span class="path4"></span>
    //           <span class="path5"></span>
    //           <span class="path6"></span>
    //         </span>
    //       </i>
    //       <div class="col">
    //           <p class="t-12 d-color"> Pending Approval</p>
    //           <span class="t-10 l-color">3/5 Approved</span>
    //       </div>
    //   </div>
    // `;

    html = `
      <div class="progress">
          <div class="progress-bar" style="width:70%;"></div>
      </div>
      <div class="progress-labels">
          <div class="t-10 d-color">2.7CR</div>
          <span class="t-10 l-color">3/5 goals</span>
          <div class="t-10 d-color">3CR</div>
      </div>
      `;

    return this.sanitized.bypassSecurityTrustHtml(html);
  }

}
