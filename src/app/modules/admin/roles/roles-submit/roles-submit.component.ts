import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'hyr-roles-submit',
  templateUrl: './roles-submit.component.html',
  styleUrls: ['./roles-submit.component.scss']
})
export class RolesSubmitComponent implements OnInit {
  roleId: string = '';
  constructor(private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.roleId = this.route.snapshot.params?.id;
  }
}
