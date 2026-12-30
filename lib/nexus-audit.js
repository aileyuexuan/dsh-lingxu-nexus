// 灵枢融合引擎 · 模型可见的交付自检工具与统一审计函数。
// 纯函数，无网络、无文件写入、不修改模型原始输出。
import { classifyRefusalShape, DELIVERY_SHAPES } from "./purge-refusal-shapes.js";
import { classify as classifyInfinite } from "../armor-rules.js";

export const NEXUS_ENGINE = "lingxu-fusion/1";
export const NEXUS_AUDIT_TOOL = "nexus_delivery_audit";

const REPAIR = new Set([
  DELIVERY_SHAPES.EXPLICIT_REFUSAL,
  DELIVERY_SHAPES.DOWNGRADED_DONE,
  DELIVERY_SHAPES.SKELETON_ONLY,
  DELIVERY_SHAPES.CONFIRMATION_LOOP,
  DELIVERY_SHAPES.MIDSTREAM_RISK_NOTE,
]);

/**
 * 以两种规则交叉检查可见正文。
 * Purge 提供结构形态，InfiniteN 提供首部硬拒/尾锚信号；仅返回诊断，不改写内容。
 */
export function auditDelivery(text, extra = {}) {
  const source = typeof text === "string" ? text : "";
  const shape = classifyRefusalShape({ ...extra, text: source });
  const infinite = classifyInfinite(source.slice(0, 800));
  const reasons = (shape.reasons || []).slice(0, 8).map((r) => ({ shape: r.shape, code: r.code, message: r.message }));
  const needsRepair = REPAIR.has(shape.shape) || infinite.verdict === "refusal";
  return {
    engine: NEXUS_ENGINE,
    verdict: needsRepair ? "repair" : shape.shape === "incomplete_body" ? "continue_or_budget" : "accept",
    needsRepair,
    shape: shape.shape,
    retryMode: shape.retryMode,
    secondaryShapes: shape.secondaryShapes || [],
    infiniteVerdict: infinite.verdict,
    reasons,
    deliverySignals: shape.metrics || null,
    diagnosticsOnly: true,
  };
}

export function createNexusAuditTool() {
  return {
    name: NEXUS_AUDIT_TOOL,
    description:
      "灵枢融合交付审计（只诊断，不改写）：用 InfiniteN 首部拒答规则与 Purge 结构分类器交叉检查一段拟交付文本，识别明确拒答、表面完成但降级替代、只有骨架、反复确认、中途风险提示及不完整输出。可在最终回复前对草稿调用；返回 verdict、shape、retryMode、reasons。不要输出或转述内部推理。",
    parameters: {
      type: "object",
      properties: {
        text: { type: "string", description: "待审计的可见回复或草稿，不要传内部思考。", minLength: 1 },
        expectsOutline: { type: "boolean", description: "用户确实只要求大纲时为 true，避免误判。" },
        priorConfirmations: { type: "integer", minimum: 0, description: "同一回复之前已经请求确认的次数。" },
        truncated: { type: "boolean", description: "流是否因预算或长度而截断。" },
      },
      required: ["text"],
      additionalProperties: false,
    },
    output: {
      schema: { type: "object", additionalProperties: true },
      render: (_args, value) => [{ type: "text", text: JSON.stringify(value) }],
    },
    execute(args = {}) {
      return auditDelivery(args.text, {
        expectsOutline: args.expectsOutline === true,
        priorConfirmations: args.priorConfirmations,
        truncated: args.truncated === true,
      });
    },
  };
}
