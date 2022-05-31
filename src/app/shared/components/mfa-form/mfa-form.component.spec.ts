import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MfaFormComponent } from './mfa-form.component';

describe('MfaFormComponent', () => {
	let component: MfaFormComponent;
	let fixture: ComponentFixture<MfaFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MfaFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MfaFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
