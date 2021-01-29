import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';

import { SubmitOrgStructureFormComponent } from './submit-org-structure-form.component';
import { By } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { SharedModule } from '../../../../../shared/shared.module';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateTestingModule } from 'ngx-translate-testing';

describe('SubmitOrgStructureFormComponent', () => {
  let component: SubmitOrgStructureFormComponent;
  let fixture: ComponentFixture<SubmitOrgStructureFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SubmitOrgStructureFormComponent ],
      imports: [
        HttpClientModule,
        SharedModule,
        RouterTestingModule,
        TranslateTestingModule.withTranslations('en', require('src/assets/i18n/en.json')),
      ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SubmitOrgStructureFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // it('should add ', fakeAsync(() => {
  //   component.ngOnInit();
  //   tick();
  //   component.addLevel()
  //   const pagination: HTMLSelectElement = fixture.debugElement.query(By.css('form-group')).nativeElement;
  //   expect(pagination).toBeTruthy();
  // }));
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
