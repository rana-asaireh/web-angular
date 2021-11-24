import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrgUnitExtraApproversComponent } from './org-struct-approvers.component';

describe('OrgUnitSubmitComponent', () => {
	let component: OrgUnitExtraApproversComponent;
	let fixture: ComponentFixture<OrgUnitExtraApproversComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OrgUnitExtraApproversComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OrgUnitExtraApproversComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
