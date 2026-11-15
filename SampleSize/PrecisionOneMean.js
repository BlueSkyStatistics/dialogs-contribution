/**
  * This file is protected by copyright (c) 2023-2025 by BlueSky Statistics, LLC.
  * All rights reserved. The copy, modification, or distribution of this file is not
  * allowed without the prior written permission from BlueSky Statistics, LLC.
 */












class PrecisionOneMean extends baseModal {
    static dialogId = 'PrecisionOneMean'
    static t = baseModal.makeT(PrecisionOneMean.dialogId)

    constructor() {
        var config = {
            id: PrecisionOneMean.dialogId,
            label: PrecisionOneMean.t('title'),
			splitProcessing: false,
            modalType: "one",
            RCode: `
library(presize)

## ---- input check: leave exactly one quantity blank; the rest runs only when the check passes ----
ss_given <- list({{selected.n | safe}} {{selected.width | safe}} NULL)
ss_solve <- NULL
ss_solve <- BSkySampleSizeCheck(
    unknowns = list("Sample Size" = ss_given[["n"]],
                    "Confidence Interval Width" = ss_given[["conf.width"]]),
    ranges   = list("Confidence Level" = list(value = {{selected.conflevel | safe}}, lo = 0, hi = 1),
                    "Standard Deviation" = list(value = {{selected.sd | safe}}, lo = 0, hi = Inf)))
if (!is.null(ss_solve) && (!is.null(ss_given[["conf.width"]]) && any(ss_given[["conf.width"]] <= 0))) { ss_solve <- NULL; stop("Confidence Interval Width must be greater than 0.", call. = FALSE) }

if (!is.null(ss_solve)) {

precision_result <- prec_mean(mean={{selected.mean | safe}}, {{selected.n | safe}}  {{selected.width | safe}} conf.level={{selected.conflevel | safe}}, sd={{selected.sd | safe}}) 

BSkyFormat(unlist(precision_result), singleTableOutputHeader="Precision Results")
} # end of input check
`
        };
        var objects = {
			howtouse: {
				el: new labelVar(config, {
					label: PrecisionOneMean.t('howtouse'), 
					style: "mb-3", 
					h:8
				})
			},
			n: {
				el: new input(config, {
					no: 'n',
					label: PrecisionOneMean.t('n'),
					placeholder: "",
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces: true,
					value: "",
					width:"w-25",
					wrapped: "n=%val%, "
				})
			},
			width: {
				el: new input(config, {
					no: 'width',
					label: PrecisionOneMean.t('width'),
					placeholder: "",
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces: true,
					value: "",
					width:"w-25",
					wrapped: "conf.width=%val%, "
				})
			},
			mean: {
				el: new input(config, {
					no: 'mean',
					label: PrecisionOneMean.t('mean'),
					style: "mt-5",
					required: true,
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces:true,
					value: "",
					width:"w-25"
				})
			},
			sd: {
				el: new input(config, {
					no: 'sd',
					label: PrecisionOneMean.t('sd'),
					required: true,
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces:true,
					value: "",
					width:"w-25"
				})
			},			
			conflevel: {
				el: new input(config, {
					no: 'conflevel',
					label: PrecisionOneMean.t('conflevel'),
					placeholder: ".95",
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces: true,
					required: true,
					value: ".95",
					width:"w-25"
				})
			}		
        };
        const content = {
            items: [objects.howtouse.el.content, objects.n.el.content, objects.width.el.content, 
					objects.mean.el.content, objects.sd.el.content, objects.conflevel.el.content
					],
            nav: {
                name: PrecisionOneMean.t('navigation'),
                icon: "icon-t1",
				datasetRequired: false,
                modal: config.id
            }
        };
        super(config, objects, content);
        
        this.help = {
            title: PrecisionOneMean.t('help.title'),
            r_help: PrecisionOneMean.t('help.r_help'), //r_help: "help(data,package='utils')",
            body: PrecisionOneMean.t('help.body')
        }
;
    }
		
	
}

module.exports = {
    render: () => new PrecisionOneMean().render()
}
