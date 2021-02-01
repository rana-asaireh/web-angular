import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { StandardEvaluationComponent } from './standard-evaluation.component';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientModule } from '@angular/common/http';
import { Location } from '@angular/common';
import { By } from '@angular/platform-browser';

describe('StandardEvaluationComponent', () => {
	let component: StandardEvaluationComponent;
	let fixture: ComponentFixture<StandardEvaluationComponent>;

	let location: Location;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StandardEvaluationComponent],
			imports: [TranslateModule.forRoot(), HttpClientModule, RouterTestingModule.withRoutes([])],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StandardEvaluationComponent);
		location = TestBed.inject(Location);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('testing back button click', async () => {
		const buttonElement = fixture.debugElement.query(By.css('.btn'));

		spyOn(location, 'back');
		buttonElement.triggerEventHandler('click', null);

		fixture.whenStable().then(() => {
			expect(location.back).toHaveBeenCalled();
		});
	});
});
