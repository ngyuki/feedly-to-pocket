TF := terraform -chdir=terraform
FUNCTION := feedly-to-raindrop

.DEFAULT_GOAL := help
.PHONY: help build init plan deploy invoke logs

help:
	@echo "Usage: make [build|plan|deploy|invoke|logs]"

# package-lock.json が更新されたときだけ入れ直す
node_modules/.package-lock.json: package.json package-lock.json
	npm ci

build: node_modules/.package-lock.json
	npm run build

init:
	$(TF) init -input=false

plan: build init
	$(TF) plan

deploy: build init
	$(TF) apply

# 本番の Lambda を実行する（保存済みの記事があれば実際に転送される）
invoke:
	aws lambda invoke --function-name $(FUNCTION) --log-type Tail --query 'LogResult' --output text /dev/stderr | base64 -d

logs:
	aws logs tail /aws/lambda/$(FUNCTION) --since 1h
