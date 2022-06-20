import { TestBed, inject } from '@angular/core/testing';
import { TemplateRef, ViewContainerRef } from '@angular/core';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { PageComponentActionDirective } from './page-component-action.directive';

describe('PageComponentActionDirective', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      PageComponentActionsService,
      TemplateRef,
      ViewContainerRef
    ]
  }));

  it('should create an instance', inject([PageComponentActionsService, TemplateRef, ViewContainerRef], (pageConfig: PageComponentActionsService, templateRef: TemplateRef<any>, viewContainer: ViewContainerRef) => {
    const directive = new PageComponentActionDirective(pageConfig, templateRef, viewContainer);
    expect(directive).toBeTruthy();
  }));
});
