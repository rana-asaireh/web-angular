import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SuggestionDateRequestListComponent } from './suggestion-date-request-list.component';

describe('SuggestionDateRequestListComponent', () => {
	let component: SuggestionDateRequestListComponent;
	let fixture: ComponentFixture<SuggestionDateRequestListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SuggestionDateRequestListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SuggestionDateRequestListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
