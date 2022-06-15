import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { StandardSurveyComponent } from './standard-survey.component';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientModule } from '@angular/common/http';
import { Location } from '@angular/common';

describe('StandardSurveyComponent', () => {
	let component: StandardSurveyComponent;
	let fixture: ComponentFixture<StandardSurveyComponent>;

	let location: Location;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StandardSurveyComponent],
			imports: [TranslateModule.forRoot(), HttpClientModule, RouterTestingModule.withRoutes([])],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StandardSurveyComponent);
		location = TestBed.inject(Location);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('testing back button click', async () => {
		fixture.detectChanges();
		const buttonElement = fixture.debugElement.nativeElement.querySelector('.btn');

		const locationSpy = spyOn(location, 'back').and.returnValue(Promise.reject({ message: 'failure' }));
		buttonElement.click();
		fixture.detectChanges();

		fixture.whenStable().then(() => {
			expect(locationSpy).toHaveBeenCalled();
		});
	});

	it('testing exit preview button click', async () => {
		fixture.detectChanges();
		const buttonElement = fixture.debugElement.nativeElement.querySelector('.btn-primary');

		const locationSpy = spyOn(location, 'back').and.returnValue(Promise.reject({ message: 'failure' }));
		buttonElement.click();
		fixture.detectChanges();

		fixture.whenStable().then(() => {
			expect(locationSpy).toHaveBeenCalled();
		});
	});
});
