import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VoiroObjectStatusComponent } from './voiro-object-status.component';

describe('VoiroObjectStatusComponent', () => {
  let component: VoiroObjectStatusComponent;
  let fixture: ComponentFixture<VoiroObjectStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VoiroObjectStatusComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VoiroObjectStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
