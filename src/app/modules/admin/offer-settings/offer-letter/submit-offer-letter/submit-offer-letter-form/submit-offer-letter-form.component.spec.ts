import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitOfferLetterFormComponent } from './submit-offer-letter-form.component';

describe('SubmitOfferLetterFormComponent', () => {
	let component: SubmitOfferLetterFormComponent;
	let fixture: ComponentFixture<SubmitOfferLetterFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SubmitOfferLetterFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SubmitOfferLetterFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
