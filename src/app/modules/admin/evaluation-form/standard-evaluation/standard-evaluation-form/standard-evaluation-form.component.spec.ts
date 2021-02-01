import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { StandardEvaluationFormComponent } from './standard-evaluation-form.component';
import { HttpClientModule } from '@angular/common/http';
import { Location } from '@angular/common';

describe('StandardEvaluationFormComponent', () => {
	let component: StandardEvaluationFormComponent;
	let fixture: ComponentFixture<StandardEvaluationFormComponent>;

	let location: Location;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StandardEvaluationFormComponent],
			imports: [TranslateModule.forRoot(), HttpClientModule],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StandardEvaluationFormComponent);
		component = fixture.componentInstance;
		location = TestBed.inject(Location);
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('testing exit preview button click', async () => {
		fixture.detectChanges();
		const buttonElement = fixture.debugElement.nativeElement.querySelector('.btn-primary');
		spyOn(location, 'back');
		buttonElement.click();
		fixture.detectChanges();

		fixture.whenStable().then(() => {
			expect(location.back).toHaveBeenCalled();
		});
	});
});
