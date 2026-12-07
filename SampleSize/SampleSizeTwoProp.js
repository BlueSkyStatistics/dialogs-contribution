/**
  * This file is protected by copyright (c) 2023-2025 by BlueSky Statistics, LLC.
  * All rights reserved. The copy, modification, or distribution of this file is not
  * allowed without the prior written permission from BlueSky Statistics, LLC.
 */












class SampleSizeTwoProp extends baseModal {
    static dialogId = 'SampleSizeTwoProp'
    static t = baseModal.makeT(SampleSizeTwoProp.dialogId)

    constructor() {
        var config = {
            id: SampleSizeTwoProp.dialogId,
            label: SampleSizeTwoProp.t('title'),
			splitProcessing: false,
            modalType: "one",
            RCode: `
library(epiR)

## ---- input check: leave exactly one quantity blank; the rest runs only when the check passes ----
ss_given <- list({{selected.nfinal | safe}}{{selected.powerfinal | safe}}{{selected.propgrp1final | safe}}{{selected.propgrp2final | safe}}NULL)
ss_solve <- NULL
ss_solve <- BSkySampleSizeCheck(
    unknowns = list("Sample Size" = ss_given[["n"]],
                    "Power" = ss_given[["power"]],
                    "Group 1 Proportion" = ss_given[["irexp1"]]),
    ranges   = list("Group 2 Proportion" = list(value = ss_given[["irexp0"]], lo = 0, hi = 1),
                    "Group 1 vs Group 2 Sample Size Ratio" = list(value = {{selected.ratio | safe}}, lo = 0, hi = Inf),
                    "Significance Level" = list(value = {{selected.siglevel | safe}}, lo = 0, hi = 1)))
if (!is.null(ss_solve) && (!is.na(ss_given[["irexp1"]]) && (ss_given[["irexp1"]] <= 0 || ss_given[["irexp1"]] >= 1))) { ss_solve <- NULL; stop("Group 1 Proportion must be between 0 and 1.", call. = FALSE) }
if (!is.null(ss_solve) && (ss_solve == "Sample Size" && ss_given[["irexp1"]] == ss_given[["irexp0"]])) { ss_solve <- NULL; stop("Group 1 and Group 2 Proportions must differ to compute a sample size.", call. = FALSE) }

if (!is.null(ss_solve)) {

result <- epi.sscohortc({{selected.propgrp1final}}{{selected.propgrp2final}}{{selected.powerfinal}}r={{selected.ratio | safe}}, {{selected.nfinal}}sided.test={{selected.altgrp | safe}}, conf.level=1-{{selected.siglevel | safe}})
power_table <- unlist(result)
names(power_table)[c(2,3)] <- c("n.group1", "n.group2")

inputparms <- data.frame(n="{{selected.n | safe}}", power="{{selected.power | safe}}", group1_prop="{{selected.propgrp1 | safe}}", group2_prop="{{selected.propgrp2 | safe}}", n_ratio={{selected.ratio | safe}}, siglevel={{selected.siglevel | safe}}, sides={{selected.altgrp | safe}})

{{if (options.selected.propgrp1=="")}}
# adding detected group 1 proportion and 2 odds ratios 
props <- result$irr*{{selected.propgrp2 | safe}}\n
oneminusprops <- 1-props
oddsratios <- (props/oneminusprops)/({{selected.propgrp2 | safe}}/(1-{{selected.propgrp2 | safe}}))
names(oddsratios) <- c("or.group1.low", "or.group1.high")
names(props) <- c("group1_prop.low", "group2_prop.high")
power_table <- c(power_table, oddsratios, props)
names(power_table)[c(5,6)] <- c("irr.group1.low", "irr.group1.high")
{{/if}}

BSkyFormat(inputparms, singleTableOutputHeader="Input Parameters")
BSkyFormat(power_table, singleTableOutputHeader="Power Results{{if (options.selected.propgrp1=='')}}, with detectable IRRs, ORs, and group 1 proportions in both directions{{/if}}")
} # end of input check
`
        };
        var objects = {
			howtouse: {
				el: new preVar(config, {
					no: "howtouse",
					label: SampleSizeTwoProp.t('howtouse'), 
					h:5
				})
			},
			n: {
				el: new input(config, {
					no: 'n',
					label: SampleSizeTwoProp.t('n'),
					placeholder: "",
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces: true,
					width:"w-25"
				})
			},
			power: {
				el: new input(config, {
					no: 'power',
					label: SampleSizeTwoProp.t('power'),
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces:true,
					value: ".8",
					width:"w-25"
				})
			},			
			propgrp1: {
				el: new input(config, {
					no: 'propgrp1',
					label: SampleSizeTwoProp.t('propgrp1'),
					placeholder: "",
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces: true,
					value: "",
					width:"w-25"
				})
			},
			propgrp2: {
				el: new input(config, {
					no: 'propgrp2',
					label: SampleSizeTwoProp.t('propgrp2'),
					placeholder: "",
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces: true,
					value: "",
					width:"w-25"
				})
			},
			ratio: {
				el: new input(config, {
					no: 'ratio',
					label: SampleSizeTwoProp.t('ratio'),
					style: "mt-5",
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces: true,
					required: true,
					value: "1",
					width:"w-25"
				})
			},		
			siglevel: {
				el: new input(config, {
					no: 'siglevel',
					label: SampleSizeTwoProp.t('siglevel'),
					placeholder: ".05",
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces: true,
					required: true,
					value: ".05",
					width:"w-25"
				})
			},
			alternativeopt: {
				el: new labelVar(config, {
					label: SampleSizeTwoProp.t('alternativeopt'), 
					style: "mt-5", 
					h:5
				})
			},
			twosided: {
				el: new radioButton(config, {
					label: SampleSizeTwoProp.t('twosided'),
					no: "altgrp",
					increment: "twosided",
					value: "2",
					state: "checked",
					extraction: "ValueAsIs"
				})
			}, 
			onesided: {
				el: new radioButton(config, {
					label: SampleSizeTwoProp.t('onesided'),
					no: "altgrp",
					increment: "onesided",
					value: "1",
					state: "",
					extraction: "ValueAsIs"
				})
			}		
        };
        const content = {
            items: [objects.howtouse.el.content, objects.n.el.content, objects.power.el.content, objects.propgrp1.el.content, objects.propgrp2.el.content, 
					objects.ratio.el.content, objects.siglevel.el.content, objects.alternativeopt.el.content, objects.twosided.el.content, objects.onesided.el.content
					],
            nav: {
                name: SampleSizeTwoProp.t('navigation'),
                icon: "icon-p2",
				datasetRequired: false,
                modal: config.id
            }
        };
        super(config, objects, content);
        
        this.help = {
            title: SampleSizeTwoProp.t('help.title'),
            r_help: SampleSizeTwoProp.t('help.r_help'), //r_help: "help(data,package='utils')",
            body: SampleSizeTwoProp.t('help.body')
        }
;
    }


	prepareExecution(instance) {
		//following lines will be there
		var res = [];
		var code_vars = {
            dataset: {
                name: $(`#${instance.config.id}`).attr('dataset') ? $(`#${instance.config.id}`).attr('dataset') : getActiveDataset()
            },
            selected: instance.dialog.extractData()
        }
		
		//create several formats
		
		//user-specified inputs
		let nspec=code_vars.selected.n.toString();
		let powerspec=code_vars.selected.power.toString();
		let propgrp1spec=code_vars.selected.propgrp1.toString();
		let propgrp2spec=code_vars.selected.propgrp2.toString();
		
		//changing to what the R functions need
		
		let nfinal="";
		if (nspec=="") {
			nfinal="n=NA, ";
		} else {
			nfinal="n="+nspec+", ";
		}
		
		let powerfinal="";
		if (powerspec=="") {
			powerfinal="power=NA, ";
		} else {
			powerfinal="power="+powerspec+", ";
		}		

		let propgrp1final="";
		if (propgrp1spec=="") {
			propgrp1final="irexp1=NA, ";
		} else {
			propgrp1final="irexp1="+propgrp1spec+", ";
		}		

		let propgrp2final="";
		if (propgrp2spec=="") {
			propgrp2final="irexp0=NA, ";
		} else {
			propgrp2final="irexp0="+propgrp2spec+", ";
		}		
	
		//create new variables under code_vars
		code_vars.selected.nfinal = nfinal
		code_vars.selected.powerfinal = powerfinal
		code_vars.selected.propgrp1final = propgrp1final
		code_vars.selected.propgrp2final = propgrp2final
		
		
		//final piece of code
            const cmd = instance.dialog.renderR(code_vars);
            res.push({ cmd: cmd, cgid: newCommandGroup(`${instance.config.id}`, `${instance.config.label}`), oriR: instance.config.RCode, code_vars: code_vars })
            return res;		
	}	
		
	
}

module.exports = {
    render: () => new SampleSizeTwoProp().render()
}
