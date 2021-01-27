import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { StandardEvaluationComponent } from './standard-evaluation.component';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { By } from '@angular/platform-browser';

describe('StandardEvaluationComponent', () => {
  let component: StandardEvaluationComponent;
  let fixture: ComponentFixture<StandardEvaluationComponent>;
  let router: Router;
  let route: ActivatedRoute;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [StandardEvaluationComponent],
      imports: [TranslateModule.forRoot(), RouterTestingModule.withRoutes([])]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StandardEvaluationComponent);
    router = TestBed.inject(Router);
    route = TestBed.inject(ActivatedRoute);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('testing exit preview button click', async () => {
    fixture.detectChanges();
    const buttonElement = fixture.debugElement.nativeElement.querySelector('.btn-primary');
    spyOn(router, 'navigate'); 
    buttonElement.click();
    fixture.detectChanges();

    fixture.whenStable().then(() => {
      expect(router.navigate).toHaveBeenCalled();
    });
  });

  it('testing back button click', async () => {
    fixture.detectChanges();
    const buttonElement = fixture.debugElement.nativeElement.querySelector('.btn-link');
    spyOn(router, 'navigate'); 
    buttonElement.click();
    fixture.detectChanges();

    fixture.whenStable().then(() => {
      expect(router.navigate).toHaveBeenCalled();
    });
  });


});
