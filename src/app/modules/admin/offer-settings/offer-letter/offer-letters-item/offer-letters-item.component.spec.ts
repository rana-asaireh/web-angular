import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OfferLettersItemComponent } from './offer-letters-item.component';

describe('OfferLettersItemComponent', () => {
	let component: OfferLettersItemComponent;
	let fixture: ComponentFixture<OfferLettersItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OfferLettersItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OfferLettersItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
