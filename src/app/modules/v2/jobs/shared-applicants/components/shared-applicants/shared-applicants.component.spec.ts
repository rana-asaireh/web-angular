import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedApplicantsComponent } from './shared-applicants.component';

describe('SharedApplicantsComponent', () => {
	let component: SharedApplicantsComponent;
	let fixture: ComponentFixture<SharedApplicantsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedApplicantsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedApplicantsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
