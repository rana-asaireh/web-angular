import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { StandardEvaluationComponent } from './standard-evaluation.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Location } from '@angular/common';

describe('StandardEvaluationComponent', () => {
	let component: StandardEvaluationComponent;
	let fixture: ComponentFixture<StandardEvaluationComponent>;

	let location: Location;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StandardEvaluationComponent],
			imports: [TranslateModule.forRoot(), RouterTestingModule.withRoutes([])],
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
		fixture.detectChanges();
		const buttonElement = fixture.debugElement.nativeElement.querySelector('.btn');
		spyOn(location, 'back');
		buttonElement.click();
		fixture.detectChanges();

		fixture.whenStable().then(() => {
			expect(location.back).toHaveBeenCalled();
		});
	});
});
