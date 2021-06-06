import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitAgencyModalComponent } from './submit-agency-modal.component';

describe('SubmitAgencyModalComponent', () => {
	let component: SubmitAgencyModalComponent;
	let fixture: ComponentFixture<SubmitAgencyModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SubmitAgencyModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SubmitAgencyModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
