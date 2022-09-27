import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedApplicantsV2Component } from './shared-applicants-v2.component';

describe('SharedApplicantsV2Component', () => {
	let component: SharedApplicantsV2Component;
	let fixture: ComponentFixture<SharedApplicantsV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedApplicantsV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedApplicantsV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
