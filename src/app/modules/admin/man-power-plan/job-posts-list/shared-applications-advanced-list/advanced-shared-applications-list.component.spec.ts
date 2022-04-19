import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdvancedSharedApplicantsComponent } from './advanced-shared-applications-list.component';

describe('AdvancedSharedApplicantsComponent', () => {
	let component: AdvancedSharedApplicantsComponent;
	let fixture: ComponentFixture<AdvancedSharedApplicantsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AdvancedSharedApplicantsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AdvancedSharedApplicantsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
