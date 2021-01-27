import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { OrgStructureService } from '../org-structure.service';

@Component({
    selector: 'hyr-submit-org-structure',
    templateUrl: './submit-org-structure.component.html',
    styleUrls: ['./submit-org-structure.component.scss']
})
export class SubmitOrgStructureComponent implements OnInit {
    isLoading = false;
    errorMsg = '';
    successMsg = '';
    evaluationFormId: string | null = '';
    action = 'create';

    constructor(private orgStructureService: OrgStructureService) { }

    ngOnInit(): void {
    }

    submitOrgStructureForm(orgStructureFormData: any): void {
        this.isLoading = true;
        this.errorMsg = '';
        this.successMsg = '';

        if (this.action === 'create') {
            this.orgStructureService.create(orgStructureFormData).subscribe(
                () => {
                    this.successMsg = '';
                    this.isLoading = false;

                },
                (error) => {
                    this.isLoading = false;
                    this.errorMsg = error?.error?.message;
                }
            )
        }
        else {
            // this.orgStructureService.update(orgStructureFormData, this.evaluationFormId).subscribe(
            //     () => {
            //       this.successMsg = 'settings.evaluation_form.new_evaluation_form_added_successfully';
            //       this.isLoading = false;
            //
            //       // redirect to list after success
            //       setTimeout(() => {
            //         this.router.navigate(['/admin/evaluation-form']);
            //       }, 2000);
            //     },
            //     (error) => {
            //       this.isLoading = false;
            //       this.errorMsg = error?.error?.message;
            //     }
            // )
        }
    }


}
