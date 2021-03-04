import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SingleProfileFieldComponent } from './single-profile-field.component';

describe('SingleRegistrationFieldComponent', () => {
	let component: SingleProfileFieldComponent;
	let fixture: ComponentFixture<SingleProfileFieldComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SingleProfileFieldComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SingleProfileFieldComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
