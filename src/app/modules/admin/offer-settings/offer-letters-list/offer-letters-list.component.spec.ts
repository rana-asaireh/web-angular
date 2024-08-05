import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OfferLettersListComponent } from './offer-letters-list.component';

describe('OfferLettersListComponent', () => {
	let component: OfferLettersListComponent;
	let fixture: ComponentFixture<OfferLettersListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OfferLettersListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OfferLettersListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
