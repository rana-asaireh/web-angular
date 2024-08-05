import { ComponentFixture, TestBed } from '@angular/core/testing';
import { offerRequisitionCardComponent } from './offer-requisition-card.component';

describe('offerRequisitionCardComponent', () => {
	let component: offerRequisitionCardComponent;
	let fixture: ComponentFixture<offerRequisitionCardComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [offerRequisitionCardComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(offerRequisitionCardComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
