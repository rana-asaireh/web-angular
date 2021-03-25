import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicantsTopBarComponent } from './applicants-top-bar.component';

describe('ApplicantsTopBarComponent', () => {
	let component: ApplicantsTopBarComponent;
	let fixture: ComponentFixture<ApplicantsTopBarComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicantsTopBarComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicantsTopBarComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
